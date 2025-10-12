# Deployment Guide

This document outlines the Nixpacks deployment configuration for battlerapph-api on Coolify.

## Prerequisites

### System Requirements

- **Node.js**: 20.18.1 or higher
- **Yarn**: 1.22.0 or higher
- **Python**: 3.12
- **yt-dlp**: Auto-installed via nixpkgs
- **ffmpeg**: Bundled via `ffmpeg-static` package

## Nixpacks Configuration

The application uses Nixpacks (`.nixpacks/config.toml`) which automatically:

1. Installs Node.js 20
2. Installs Python 3.12 with pip
3. Installs yt-dlp from nixpkgs (stable version)
4. Installs dependencies via Yarn
5. Builds the application
6. Starts the production server

**Configuration**: `.nixpacks/config.toml`

```toml
[setup]
nixPkgs = ["nodejs_20", "python312", "python312Packages.pip", "python312Packages.yt-dlp"]

[phases.build]
cmds = ["yarn install --frozen-lockfile", "yarn build"]

[start]
cmd = "yarn start:prod"
```

### Why This Approach Works Better

Using `python312Packages.yt-dlp` from nixpkgs instead of pip:

- ✅ **More reliable**: Installed directly from Nix package repository
- ✅ **Faster builds**: No pip download/compilation needed
- ✅ **Better caching**: Nix handles caching efficiently
- ✅ **Guaranteed availability**: Package is always accessible in build environment

## Environment Variables

Ensure the following environment variables are set in your deployment platform:

### Required

- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `WHISPER_API_TOKEN` - API token for Lemonfox AI transcription service

### Optional (YouTube Download Enhancement)

- `YOUTUBE_COOKIES_FILE` - Path to Netscape format cookies file for authenticated YouTube access

## YouTube Download Feature

### How It Works

1. **yt-dlp**: Downloads YouTube videos
2. **ffmpeg-static**: Converts audio to MP3 (bundled, no system install needed)
3. **Automatic cleanup**: Audio files are deleted after processing

### Version Management

The application uses **yt-dlp** from nixpkgs (managed by Nix package repository). The version is automatically kept stable by nixpkgs.

**Current approach (Recommended):**

```toml
[setup]
nixPkgs = ["nodejs_20", "python312", "python312Packages.yt-dlp"]
```

**Alternative - Install specific version via pip:**

```toml
[setup]
nixPkgs = ["nodejs_20", "python312", "python312Packages.pip"]

[phases.setup]
cmds = ["pip3 install --user yt-dlp==VERSION"]
```

Always test locally before deploying.

## Deployment to Coolify

### Initial Setup

1. Create new service in Coolify
2. Connect your Git repository
3. Coolify will auto-detect Nixpacks configuration
4. Set environment variables in Coolify UI
5. Deploy!

### Deployment Process

```bash
# Commit changes
git add .
git commit -m "Update deployment configuration"
git push origin main

# Coolify will automatically:
# 1. Pull latest code
# 2. Install Node.js 20, Python 3.12, and yt-dlp via nixpkgs
# 3. Install dependencies with Yarn
# 4. Build application
# 5. Start server
```

### Verification

After deployment, check logs in Coolify for:

```
✅ Using yt-dlp via python3
✅ Using ffmpeg from: /app/node_modules/ffmpeg-static
```

## Troubleshooting

### Issue: yt-dlp not found

**Solution**: Verify Python and pip are installed during setup phase

```bash
python3 --version
python3 -m yt_dlp --version
```

### Issue: ffmpeg not found

**Solution**: Check that `ffmpeg-static` is in dependencies

```bash
ls node_modules/ffmpeg-static/
```

### Issue: YouTube download fails with 403

**Solution**:

1. Usually works without authentication (yt-dlp is very reliable)
2. If persistent, add `YOUTUBE_COOKIES_FILE` environment variable
3. Export cookies from browser using "Get cookies.txt LOCALLY" extension

### Issue: Audio files accumulating on disk

**Solution**: The app automatically deletes audio files after processing. Check logs for:

```
🗑️  Deleted audio file: /app/dist/utils/ai-generated-verse-X.mp3
```

### Issue: Yarn lockfile conflicts

**Solution**: Ensure `yarn.lock` is committed to git

```bash
git add yarn.lock
git commit -m "Update yarn lockfile"
```

## Performance Considerations

### Disk Space

- Each MP3 file: ~2-5MB (temporary, auto-deleted)
- MongoDB data: Primary storage concern
- No persistent audio storage needed

### Memory

- Base application: ~150-200MB
- Per video download: +50-100MB (temporary)
- Recommend: Minimum 512MB RAM

### CPU

- Video downloading: I/O bound
- Audio conversion: CPU intensive (short bursts)
- Recommend: 1-2 CPU cores minimum

## Monitoring

### Logs to Monitor

- `✅ Using yt-dlp via...` - Confirms yt-dlp is working
- `✅ Using ffmpeg from...` - Confirms ffmpeg is available
- `🗑️  Deleted audio file...` - Confirms cleanup is working
- Any `❌` or `⚠️` messages - Indicates issues

## Security Notes

1. **Dependency pinning**: yt-dlp version is pinned for consistency
2. **Temporary files**: Audio files are deleted immediately after use
3. **No credentials stored**: YouTube cookies (if used) should be mounted securely
4. **Frozen lockfile**: Uses `--frozen-lockfile` to prevent unexpected dependency changes

## Maintenance

### Regular Updates

- **Node.js**: Update when LTS versions are released
- **yt-dlp**: Update quarterly or when YouTube API changes break functionality
- **Dependencies**: Run `yarn audit` and `yarn upgrade` regularly

### Rollback Procedure

If deployment fails:

1. Revert Git commit
2. Push to trigger redeployment
3. Coolify will deploy previous working version

## Local Development

To test the deployment configuration locally:

```bash
# Install dependencies
yarn install

# Build the application
yarn build

# Start production server
yarn start:prod
```

To test with yt-dlp locally:

```bash
# Make sure Python 3.12+ is installed
python3 --version

# Install yt-dlp
pip install yt-dlp==2025.9.26

# Verify installation
python3 -m yt_dlp --version
```

## Support

For issues specific to:

- **Nixpacks**: https://nixpacks.com/docs
- **yt-dlp**: https://github.com/yt-dlp/yt-dlp
- **Coolify**: https://coolify.io/docs
- **Yarn**: https://yarnpkg.com
