import Hero from "@/components/sections/Hero";
import FoundationFilm from "@/components/sections/FoundationFilm";
import Stats from "@/components/sections/Stats";
import Services from "@/components/sections/Services";
import SupportImpact from "@/components/sections/SupportImpact";
import LeadershipMessages from "@/components/sections/LeadershipMessages";
import MissionVision from "@/components/sections/MissionVision";
import News from "@/components/sections/News";
import AtWork from "@/components/sections/AtWork";
import OrderCTA from "@/components/sections/OrderCTA";

/**
 * THE SECTIONS WITH PHOTOGRAPHS COME FIRST.
 *
 * Below the hero the news cards (whatever staff attach in the sheet) and the
 * two leadership messages (the Chairman's and the President's board portraits)
 * carry photographs; AtWork carries three more further down. The rest is icon
 * tiles. Leading with faces rather than icons means a visitor meets the
 * Foundation as people before they meet it as a list of programme areas.
 *
 * NEWS LEADS, AND IT DISPLACED THE CHAIRMAN'S WELCOME TO DO IT. The welcome
 * was here on the argument that it is the natural thing to read after the
 * hero, which is true of a real one — but both messages are still the
 * fabricated placeholders awaiting PMAFI's text, so the page was opening with
 * invented copy and burying the Foundation's actual announcements six bands
 * down, past a point most visitors never scroll. Current news outranks copy
 * nobody has written yet. WHEN THE REAL MESSAGES ARRIVE this is worth
 * revisiting: the original reasoning becomes sound again, and the trade is
 * then a genuine one rather than placeholder-versus-fact.
 *
 * LEADERSHIPMESSAGES RENDERS TWO SECTIONS, NOT ONE — white then slate-50, the
 * second mirrored. It is a fragment rather than a wrapper precisely so those
 * two bands sit in this sequence like any other, and it counts as two when
 * checking the alternation below.
 *
 * THE BACKGROUNDS ALTERNATE, AND THAT CONSTRAINS THE REST.
 * The Chairman's message is white and the President's slate-50, News slate-50,
 * FoundationFilm slate-50, Stats white, AtWork slate-50, Services slate-50, and
 * MissionVision, SupportImpact and OrderCTA are all #0a1628. Two bands of one
 * colour touching read as a single enormous section with a gap in the middle,
 * so SupportImpact sits BEFORE Services rather than after it, keeping a light
 * section between those two dark ones — and AtWork sits between Stats and
 * SupportImpact, the only seam where another slate band does not land against
 * News's or Services'. Reordering these again means checking that same thing.
 *
 * THIS IS WHY FOUNDATIONFILM MOVED DOWN when News came up, and it was forced
 * rather than chosen. The film is slate-50 and so is News, so News could not
 * sit on either side of it; after MissionVision is the ONLY remaining seam
 * where a slate band does not touch another one. Check it against both states,
 * because the film renders null until `video.url` is set in the content sheet
 * and the violation would otherwise appear on the day PMAFI pastes the link,
 * long after whoever moved it had stopped looking:
 *
 *   film live:   dark · slate · white · slate · dark · slate · white · slate · dark · slate · dark
 *   film hidden: dark · slate · white · slate · dark · white · slate · dark · slate · dark
 *
 * MissionVision goes AFTER the messages rather than before them. It is formal
 * prose, and putting it between the hero and the messages would undo the
 * ordering above — a visitor would meet the Foundation as a statement before
 * meeting it as a person. After the messages it also reads in the right order:
 * the officers speak, then the Foundation states what it is formally for. It is
 * also what separates the President's slate band from News's.
 */
export default function Home() {
  return (
    <main>
      <Hero />
      <News />
      <LeadershipMessages />
      <MissionVision />
      {/* Renders nothing until `video.url` is set in the content sheet. Sits
          here rather than under the hero because News is slate-50 too — see
          the note above. */}
      <FoundationFilm />
      <Stats />
      <AtWork />
      <SupportImpact />
      <Services />
      <OrderCTA />
    </main>
  );
}
