import { Link } from '@tanstack/react-router'
import { TEXT_PAGE_LINK, TextPage, TextSection } from '#/components/TextPage'
import { ABOUT_TITLE } from '#/constants/text-pages'
import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  EVENTS_SEARCH_DEFAULTS,
  LOCATIONS_SEARCH_DEFAULTS,
  TOURNAMENTS_SEARCH_DEFAULTS,
} from '#/lib/list-search-params'

export default function About() {
  return (
    <TextPage
      title={ABOUT_TITLE}
      intro="Battle Rap PH is an independent, non-commercial archive of Philippine battle rap: what was said in each battle, who said it, and where and when it happened. It is also known as Battle Rap Philippines or BattleRapPH."
    >
      <TextSection heading="What is in the archive">
        <p>
          <Link to="/battles" search={BATTLES_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>Battles</Link> with transcripts, rhyme
          scheme breakdowns and annotations, the records of the{' '}
          <Link to="/emcees" search={EMCEES_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>emcees</Link> who fought them, and the{' '}
          <Link to="/events" search={EVENTS_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>events</Link>,{' '}
          <Link to="/tournaments" search={TOURNAMENTS_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>tournaments</Link> and{' '}
          <Link to="/locations" search={LOCATIONS_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>venues</Link> they belong to. It is kept
          for education, study and anyone who wants to read a bar again.
        </p>
      </TextSection>

      <TextSection heading="Who maintains it">
        <p>
          Listeners contribute to the archive, and the site’s admins maintain it. The admins review
          every suggested correction and read every message sent to the site.
        </p>
      </TextSection>

      <TextSection heading="How transcripts are made">
        <p>
          Transcripts are written from the battle’s video. Some start as an automatic draft made
          from the audio, so expect mistakes: a misheard word, or a line credited to the wrong
          emcee.
        </p>
        <p>
          Not every battle has a transcript yet. A battle without one still lists its emcees, event
          and video.
        </p>
      </TextSection>

      <TextSection heading="How mistakes get fixed">
        <p>
          Press the pen next to any line of a transcript to suggest a correction. Battle, emcee,
          event, tournament, venue and league pages also take corrections to their facts. You need
          an account to send one, and an admin reviews it before anything changes on the site.
        </p>
        <p>
          Signed-in listeners can also annotate a line to explain a reference or a double meaning.
          Annotations show their author’s username and are that listener’s reading, not a statement
          from the emcee.
        </p>
      </TextSection>

      <TextSection heading="The leagues and their videos">
        <p>
          Battle Rap PH does not speak for any league or emcee, and nothing here is official.
          Videos play through YouTube’s own player and stay on YouTube. Raps, lyrics and league
          trademarks belong to their creators and owners.
        </p>
      </TextSection>

      <TextSection heading="Takedowns and contact">
        <p>
          If you own something shown here and want it changed or removed, the{' '}
          <Link to="/terms" className={TEXT_PAGE_LINK}>terms</Link> say how to ask.
        </p>
        <p>
          For a missing battle, a question or anything else,{' '}
          <Link to="/contact" className={TEXT_PAGE_LINK}>send the admins a message</Link>.
        </p>
      </TextSection>
    </TextPage>
  )
}
