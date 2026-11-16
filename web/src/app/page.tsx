import Link from "next/link";
import { Staff } from "@/components/Staff";
import { parseTokens } from "@/lib/music";

const READING = parseTokens("Do4 Re4 Mi4 Fa4 Sol4 La4 Si4 Do5 Re5 Mi5 Fa5").notes;

export default function BasicsPage() {
  return (
    <>
      <div className="stack tight">
        <h1>Start here</h1>
        <p className="lede">Every note uses Spanish names (Do, Re, Mi, Fa, Sol, La, Si), and a 3D saxophone shows which keys to press. Notes are shown as <b>written</b> for saxophone, the way sax sheet music is printed. Follow these three steps on day one.</p>
      </div>

      <div className="path">
        <div className="card stack tight"><span className="n">1</span><h3>Set up and make a sound</h3><p className="small muted">Read the cards below: assembling, mouth position and breathing. Then blow a long, steady note with no keys pressed.</p></div>
        <div className="card stack tight"><span className="n">2</span><h3>Learn Si, La and Sol</h3><p className="small muted">These three use only the left hand. They are the traditional first notes.</p>
          <div className="row"><Link className="btn" href="/notes?m=71">Si</Link><Link className="btn" href="/notes?m=69">La</Link><Link className="btn" href="/notes?m=67">Sol</Link></div></div>
        <div className="card stack tight"><span className="n">3</span><h3>Play your first song</h3><p className="small muted">“Hot Cross Buns” uses only Si, La and Sol. Play along slowly with the animation.</p>
          <div className="row"><Link className="btn pri" href="/songs/hot-cross-buns">Open the song</Link></div></div>
      </div>

      <div className="bgrid">
        <div className="card stack"><h3>Assembling the sax</h3><ol>
          <li>Hang the neck strap first, then hook the body onto it.</li>
          <li>Wet the reed in your mouth for a minute.</li>
          <li>Place the reed&apos;s flat side on the mouthpiece; the tips line up, with a hair of mouthpiece showing.</li>
          <li>Slide the ligature over, screws to the right, and tighten gently.</li>
          <li>Push the mouthpiece about a third of the way onto the neck cork, then attach the neck to the body.</li></ol></div>
        <div className="card stack"><h3>Mouth position (embouchure)</h3><ul>
          <li>Roll your lower lip slightly over your bottom teeth.</li>
          <li>Rest your top teeth on top of the mouthpiece, about 1 cm from the tip.</li>
          <li>Close the corners of your mouth around it like a drawstring. Don&apos;t puff your cheeks.</li>
          <li>Too squeaky? Take a little less mouthpiece. Airy and weak? Take a little more.</li></ul></div>
        <div className="card stack"><h3>Breathing and starting a note</h3><ul>
          <li>Breathe low, into your belly, not your shoulders.</li>
          <li>Blow warm, steady air, as if fogging a cold window, but faster.</li>
          <li>Start each note with your tongue touching the reed, then say “ta” or “da” to release it.</li>
          <li>Practise long tones: hold one note for 8 slow counts, keeping it even.</li></ul></div>
        <div className="card stack"><h3>Holding the sax</h3><ul>
          <li><b>Left hand on top</b>, right hand below.</li>
          <li>Left thumb rests on the round thumb rest, touching the octave key behind it.</li>
          <li>Right thumb goes under the hook near the bottom.</li>
          <li>Keep fingers curved and close to the pearl keys. Press with the pads of your fingers.</li></ul></div>
        <div className="card stack"><h3>Reading notes: Do Re Mi on the staff</h3>
          <Staff notes={READING} bars={false} />
          <p className="small muted">Lines from the bottom: <b>Mi Sol Si Re Fa</b>. Spaces: <b>Fa La Do Mi</b>. Do4 (middle Do) sits on a small extra line below the staff.</p></div>
        <div className="card stack"><h3>Why my sax sounds “different” from the piano</h3>
          <p className="small">The sax is a transposing instrument. On an <b>alto</b>, a written Do sounds like Mi♭ on the piano; on a <b>tenor</b>, it sounds like Si♭. This app always shows the written note (what you finger), and its sound plays the real pitch of the sax you choose at the top.</p></div>
        <div className="card stack"><h3>A 20-minute practice routine</h3><ol>
          <li>5 min: long tones on Sol, La, Si, then lower notes.</li>
          <li>5 min: a scale (Sol mayor, then Do mayor), slowly.</li>
          <li>10 min: a song, first in step mode, then playing along.</li></ol></div>
        <div className="card stack"><h3>Caring for it</h3><ul>
          <li>After playing, pull a swab through the body and neck.</li>
          <li>Take the reed off, dry it, and keep it in a reed case.</li>
          <li>Never carry the sax by the keys or the neck.</li></ul></div>
      </div>
    </>
  );
}
