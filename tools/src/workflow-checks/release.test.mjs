// Issue #27: back-to-back pushes to main must not mis-version a release.
//
// This replays the real `run:` scripts of each release workflow against a
// throwaway git repo with a bare "origin", the way GitHub would: runs in the
// same concurrency group go one after another, and each starts from what
// `actions/checkout` gives it. `gh` is a stub that records releases.
//
// The workflows run on ubuntu, so this needs bash and is skipped on Windows.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const skip = process.platform === 'win32' ? 'release workflows run on ubuntu; needs bash' : false

const apps = {
  admin: { folder: 'apps/admin', workspace: 'battlerapph-admin', tagPrefix: 'admin-v' },
  web: { folder: 'apps/web', workspace: 'webapp', tagPrefix: 'web-v' },
  supabase: { folder: 'supabase', workspace: null, tagPrefix: 'supabase-v' },
}

// --- a tiny reader for the shape these workflow files use -------------------

const parseSteps = (file) => {
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  const start = lines.findIndex((line) => /^ {4}steps:\s*$/.test(line))
  assert.notEqual(start, -1, `${file}: no steps`)

  const steps = []
  let step = null
  let block = null // { key, indent, lines } for `key: |` and nested maps

  const flush = () => {
    if (block && step) {
      step[block.key] = block.map ? block.value : block.lines.join('\n')
    }
    block = null
  }

  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break
    const item = line.match(/^ {6}- (\w[\w-]*):\s*(.*)$/)
    if (item) {
      flush()
      step = {}
      steps.push(step)
      step[item[1]] = item[2]
      continue
    }
    if (block) {
      if (line.trim() === '' || line.match(/^ */)[0].length > 8) {
        if (block.map) {
          const pair = line.match(/^\s+([\w-]+):\s*(.*)$/)
          if (pair) block.value[pair[1]] = pair[2].replace(/^'(.*)'$/, '$1')
        } else {
          block.lines.push(line.slice(10))
        }
        continue
      }
      flush()
    }
    const key = line.match(/^ {8}([\w-]+):\s*(.*)$/)
    if (!key || !step) continue
    if (key[2] === '|') block = { key: key[1], lines: [] }
    else if (key[2] === '' || key[2] === '>-') block = { key: key[1], map: key[2] === '', value: {}, lines: [] }
    else step[key[1]] = key[2]
  }
  flush()
  return steps
}

const expression = (text, ctx) =>
  text.replace(/\$\{\{\s*(.*?)\s*\}\}/g, (_, expr) => {
    if (expr in ctx.expressions) return ctx.expressions[expr]
    throw new Error(`unhandled expression: ${expr}`)
  })

const condition = (text, steps) =>
  text.split('&&').every((part) => {
    const m = part.trim().match(/^steps\.([\w-]+)\.outputs\.([\w-]+) == '([^']*)'$/)
    if (!m) throw new Error(`unhandled condition: ${part}`)
    return steps[m[1]]?.outputs?.[m[2]] === m[3]
  })

const readKeyValues = (file) =>
  Object.fromEntries(
    fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .filter((line) => line.includes('='))
      .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
  )

// --- the sandbox -------------------------------------------------------------

const sandbox = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'release-replay-'))
  const gitconfig = path.join(dir, 'gitconfig')
  fs.writeFileSync(gitconfig, '[user]\n\tname = Dev\n\temail = dev@example.com\n[init]\n\tdefaultBranch = main\n')
  const bin = path.join(dir, 'bin')
  fs.mkdirSync(bin)
  const ghLog = path.join(dir, 'gh.log')
  fs.writeFileSync(path.join(bin, 'gh'), `#!/usr/bin/env bash\necho "$*" >> "${ghLog}"\n`, { mode: 0o755 })
  const env = {
    ...process.env,
    PATH: `${bin}${path.delimiter}${process.env.PATH}`,
    GIT_CONFIG_GLOBAL: gitconfig,
    GIT_CONFIG_NOSYSTEM: '1',
    npm_config_offline: 'true',
    npm_config_update_notifier: 'false',
    npm_config_fund: 'false',
    npm_config_audit: 'false',
  }
  const sh = (cwd, script, extraEnv = {}) =>
    spawnSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', '-c', script], {
      cwd,
      env: { ...env, ...extraEnv },
      encoding: 'utf8',
    })
  const must = (cwd, script) => {
    const r = sh(cwd, script)
    if (r.status !== 0) throw new Error(`${script}\n${r.stdout}\n${r.stderr}`)
    return r.stdout.trim()
  }
  return { dir, env, sh, must, ghLog }
}

const seed = (box, app) => {
  const origin = path.join(box.dir, 'origin.git')
  const dev = path.join(box.dir, 'dev')
  box.must(box.dir, `git init -q --bare "${origin}" && git clone -q "${origin}" "${dev}"`)

  const write = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(dev, rel)), { recursive: true })
    fs.writeFileSync(path.join(dev, rel), text)
  }
  write(`${app.folder}/CHANGELOG.md`, '# Changelog\n\n## [Unreleased]\n\n## [0.1.1] (2026-12-05)\n\n- fix: old\n')
  if (app.workspace) {
    write('package.json', JSON.stringify({ name: 'repo', private: true, workspaces: [app.folder] }, null, 2) + '\n')
    write(`${app.folder}/package.json`, JSON.stringify({ name: app.workspace, version: '0.1.1' }, null, 2) + '\n')
    box.must(dev, 'npm install --package-lock-only --ignore-scripts >/dev/null')
  }
  box.must(dev, `git add -A && git commit -qm "chore: start" && git tag -a ${app.tagPrefix}0.1.1 -m start && git push -q --follow-tags origin main`)
  return { origin, dev }
}

// A developer push: one changelog line plus a code change in the app folder.
// With `reword`, the push also rewrites that earlier entry, so it touches the
// same lines as a release commit made from the commit before it.
const push = (box, repo, app, name, { reword } = {}) => {
  box.must(repo.dev, 'git pull -q --rebase origin main')
  const file = path.join(repo.dev, app.folder, 'CHANGELOG.md')
  const lines = fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => (reword && line === `- fix: change ${reword}` ? `- fix: change ${reword}, reworded` : line))
  const next = lines.findIndex((line, i) => i > lines.findIndex((l) => /^## \[Unreleased\]/.test(l)) && /^## /.test(line))
  // The newest entry goes last in the section, right above the previous version.
  lines.splice(next - 1, 0, `- fix: change ${name}`)
  fs.writeFileSync(file, lines.join('\n'))
  fs.writeFileSync(path.join(repo.dev, app.folder, `${name}.txt`), name)
  box.must(repo.dev, `git add -A && git commit -qm "fix: change ${name}" && git push -q origin main`)
  return box.must(repo.dev, 'git rev-parse HEAD')
}

// One workflow run, triggered by the push of `sha`.
const runWorkflow = (box, repo, workflow, sha, { beforeStep = {} } = {}) => {
  const work = fs.mkdtempSync(path.join(box.dir, 'run-'))
  const temp = fs.mkdtempSync(path.join(box.dir, 'tmp-'))
  const ctx = { expressions: { "inputs.bump || 'auto'": 'auto', 'github.token': 'token' } }
  const steps = {}
  let env = { RUNNER_TEMP: temp }

  for (const [i, step] of parseSteps(workflow).entries()) {
    beforeStep[step.name]?.()
    if (step.if && !condition(step.if, steps)) continue

    if (step.uses?.startsWith('actions/checkout')) {
      // fetch-depth 0: full history and tags. No `ref` means the push's own commit.
      const ref = step.with?.ref ?? sha
      box.must(box.dir, `git clone -q "${repo.origin}" "${work}" && cd "${work}" && git checkout -q ${ref}`)
      continue
    }
    if (step.uses) continue // setup-node: the local node is used
    if (/npm install -g/.test(step.run)) continue // the local npm is used

    const output = path.join(temp, `output-${i}`)
    const envFile = path.join(temp, `env-${i}`)
    fs.writeFileSync(output, '')
    fs.writeFileSync(envFile, '')
    const stepEnv = Object.fromEntries(Object.entries(step.env ?? {}).map(([k, v]) => [k, expression(v, ctx)]))
    const r = box.sh(work, step.run, { ...env, ...stepEnv, GITHUB_OUTPUT: output, GITHUB_ENV: envFile })
    if (r.status !== 0) return { ok: false, failedStep: step.name, log: r.stdout + r.stderr }
    if (step.id) steps[step.id] = { outputs: readKeyValues(output) }
    env = { ...env, ...readKeyValues(envFile) }
  }
  return { ok: true, steps }
}

// --- the checks ----------------------------------------------------------------

const finalState = (box, repo, app) => {
  const check = path.join(box.dir, 'check')
  fs.rmSync(check, { recursive: true, force: true })
  box.must(box.dir, `git clone -q "${repo.origin}" "${check}"`)
  const changelog = fs.readFileSync(path.join(check, app.folder, 'CHANGELOG.md'), 'utf8')
  const tags = box.must(check, `git tag --list '${app.tagPrefix}*' --sort=v:refname`).split('\n')
  const releases = fs.existsSync(box.ghLog)
    ? fs.readFileSync(box.ghLog, 'utf8').trim().split('\n').map((line) => line.split(' ')[2])
    : []
  const sections = Object.fromEntries(
    changelog
      .split(/^## /m)
      .slice(1)
      .map((s) => [s.slice(0, s.indexOf('\n')).match(/\[(.*?)\]/)[1], s.slice(s.indexOf('\n')).trim()]),
  )
  const version = app.workspace
    ? JSON.parse(fs.readFileSync(path.join(check, app.folder, 'package.json'), 'utf8')).version
    : null
  return { tags, releases, sections, version }
}

const assertConsistent = (state, app, names) => {
  // Everything pushed has been released, and nothing is waiting.
  assert.equal(state.sections.Unreleased, '', 'the [Unreleased] section should be empty')
  for (const name of names) {
    const holders = Object.entries(state.sections).filter(([, body]) => body.includes(`change ${name}`))
    assert.equal(holders.length, 1, `change ${name} should be in exactly one released section`)
  }
  // Every version section has its own tag and GitHub release.
  const released = Object.keys(state.sections).filter((v) => v !== 'Unreleased' && v !== '0.1.1')
  assert.deepEqual(state.tags, [`${app.tagPrefix}0.1.1`, ...released.toReversed().map((v) => `${app.tagPrefix}${v}`)])
  assert.deepEqual(state.releases, released.toReversed().map((v) => `${app.tagPrefix}${v}`))
  if (state.version) assert.equal(`${app.tagPrefix}${state.version}`, state.tags.at(-1))
}

for (const [key, app] of Object.entries(apps)) {
  const workflow = path.join(root, '.github/workflows', `release-${key}.yml`)

  test(`release-${key}: two pushes queued behind each other both get released`, { skip }, () => {
    const box = sandbox()
    const repo = seed(box, app)
    const a = push(box, repo, app, 'A')
    const b = push(box, repo, app, 'B')

    const first = runWorkflow(box, repo, workflow, a)
    assert.ok(first.ok, `run for A failed at "${first.failedStep}":\n${first.log}`)
    const second = runWorkflow(box, repo, workflow, b)
    assert.ok(second.ok, `run for B failed at "${second.failedStep}":\n${second.log}`)

    assertConsistent(finalState(box, repo, app), app, ['A', 'B'])
  })

  test(`release-${key}: a push landing mid-run does not fail either run`, { skip }, () => {
    const box = sandbox()
    const repo = seed(box, app)
    const a = push(box, repo, app, 'A')
    let b

    const first = runWorkflow(box, repo, workflow, a, {
      beforeStep: { 'Commit and tag': () => (b = push(box, repo, app, 'B')) },
    })
    assert.ok(first.ok, `run for A failed at "${first.failedStep}":\n${first.log}`)
    const second = runWorkflow(box, repo, workflow, b)
    assert.ok(second.ok, `run for B failed at "${second.failedStep}":\n${second.log}`)

    assertConsistent(finalState(box, repo, app), app, ['A', 'B'])
  })

  test(`release-${key}: a mid-run push that conflicts with the release commit hands over to the next run`, { skip }, () => {
    const box = sandbox()
    const repo = seed(box, app)
    const a = push(box, repo, app, 'A')
    let b

    const first = runWorkflow(box, repo, workflow, a, {
      beforeStep: { 'Commit and tag': () => (b = push(box, repo, app, 'B', { reword: 'A' })) },
    })
    assert.ok(first.ok, `run for A failed at "${first.failedStep}":\n${first.log}`)
    assert.equal(first.steps.commit.outputs.released, 'no', 'the conflicting run should step aside')
    const second = runWorkflow(box, repo, workflow, b)
    assert.ok(second.ok, `run for B failed at "${second.failedStep}":\n${second.log}`)

    const state = finalState(box, repo, app)
    assertConsistent(state, app, ['A, reworded', 'B'])
    assert.deepEqual(state.releases, [`${app.tagPrefix}0.1.2`], 'one release holding both entries')
  })

  test(`release-${key}: a single push is released once`, { skip }, () => {
    const box = sandbox()
    const repo = seed(box, app)
    const a = push(box, repo, app, 'A')
    const run = runWorkflow(box, repo, workflow, a)
    assert.ok(run.ok, `run failed at "${run.failedStep}":\n${run.log}`)
    const state = finalState(box, repo, app)
    assertConsistent(state, app, ['A'])
    assert.deepEqual(state.releases, [`${app.tagPrefix}0.1.2`])
  })
}
