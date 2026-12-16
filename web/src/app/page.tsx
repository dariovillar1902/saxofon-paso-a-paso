import Link from "next/link";
import { Staff } from "@/components/Staff";
import { parseTokens } from "@/lib/music";

const READING = parseTokens("Do4 Re4 Mi4 Fa4 Sol4 La4 Si4 Do5 Re5 Mi5 Fa5").notes;

export default function BasicsPage() {
  return (
    <>
      <header className="bill">
        <h1>Empezá por acá</h1>
        <p className="lede">Las notas usan los nombres de siempre (Do, Re, Mi, Fa, Sol, La, Si) y un saxo en 3D te muestra qué llaves apretar. Las notas aparecen <b>escritas</b> para saxo, como en las partituras de saxo. Seguí estos tres pasos el primer día.</p>
      </header>

      <div className="path">
        <div className="card stack tight"><span className="n">1</span><h2 className="h3">Armá el saxo y sacá un sonido</h2><p className="small muted">Leé las tarjetas de abajo: armado, posición de la boca y respiración. Después soplá una nota larga y pareja sin apretar ninguna llave.</p></div>
        <div className="card stack tight"><span className="n">2</span><h2 className="h3">Aprendé Si, La y Sol</h2><p className="small muted">Las tres se tocan solo con la mano izquierda. Son las primeras notas de siempre.</p>
          <div className="row"><Link className="btn" href="/notas?m=71">Si</Link><Link className="btn" href="/notas?m=69">La</Link><Link className="btn" href="/notas?m=67">Sol</Link></div></div>
        <div className="card stack tight"><span className="n">3</span><h2 className="h3">Tocá tu primera canción</h2><p className="small muted">“Hot Cross Buns” usa solo Si, La y Sol. Tocala despacio siguiendo la animación.</p>
          <div className="row"><Link className="btn pri" href="/canciones/hot-cross-buns">Abrir la canción</Link></div></div>
      </div>

      <div className="bgrid">
        <div className="card stack"><h2 className="h3">Cómo armar el saxo</h2><ol>
          <li>Colgate primero el arnés (la correa) y después enganchá el cuerpo.</li>
          <li>Humedecé la caña en la boca durante un minuto.</li>
          <li>Apoyá el lado plano de la caña sobre la boquilla; las puntas quedan alineadas, con apenas un pelito de boquilla a la vista.</li>
          <li>Pasá la abrazadera, con los tornillos a la derecha, y ajustala suave.</li>
          <li>Meté la boquilla hasta un tercio del corcho del tudel y después encastrá el tudel en el cuerpo.</li></ol></div>
        <div className="card stack"><h2 className="h3">Posición de la boca (embocadura)</h2><ul>
          <li>Doblá un poco el labio inferior sobre los dientes de abajo.</li>
          <li>Apoyá los dientes de arriba sobre la boquilla, a 1 cm de la punta más o menos.</li>
          <li>Cerrá las comisuras alrededor como un cordón. No infles los cachetes.</li>
          <li>¿Chilla mucho? Meté un poco menos de boquilla. ¿Suena soplado y débil? Meté un poco más.</li></ul></div>
        <div className="card stack"><h2 className="h3">Respirar y empezar una nota</h2><ul>
          <li>Respirá bajo, con la panza, no con los hombros.</li>
          <li>Soplá aire tibio y parejo, como para empañar un vidrio frío, pero más rápido.</li>
          <li>Empezá cada nota con la lengua tocando la caña y soltala diciendo “ta” o “da”.</li>
          <li>Practicá notas largas: sostené una nota 8 tiempos lentos, bien pareja.</li></ul></div>
        <div className="card stack"><h2 className="h3">Cómo sostener el saxo</h2><ul>
          <li><b>Mano izquierda arriba</b>, mano derecha abajo.</li>
          <li>El pulgar izquierdo va en el apoyo redondo, tocando la llave de octava que está detrás.</li>
          <li>El pulgar derecho va debajo del gancho, cerca de la parte de abajo.</li>
          <li>Dedos curvos y cerca de las llaves con nácar. Apretá con las yemas.</li></ul></div>
        <div className="card stack"><h2 className="h3">Leer notas: Do Re Mi en el pentagrama</h2>
          <Staff notes={READING} bars={false} />
          <p className="small muted">Líneas desde abajo: <b>Mi Sol Si Re Fa</b>. Espacios: <b>Fa La Do Mi</b>. El Do4 (Do central) va en una línea adicional debajo del pentagrama.</p></div>
        <div className="card stack"><h2 className="h3">¿Por qué mi saxo suena “distinto” que el piano?</h2>
          <p className="small">El saxo es un instrumento transpositor. En el <b>alto</b>, un Do escrito suena como un Mi♭ del piano; en el <b>tenor</b>, como un Si♭. La app siempre muestra la nota escrita (la que digitás) y el sonido reproduce la altura real del saxo que elijas arriba.</p></div>
        <div className="card stack"><h2 className="h3">Una rutina de 20 minutos</h2><ol>
          <li>5 min: notas largas en Sol, La y Si, y después más graves.</li>
          <li>5 min: una escala (Sol mayor y después Do mayor), despacio.</li>
          <li>10 min: una canción, primero nota por nota y después tocando junto con la app.</li></ol></div>
        <div className="card stack"><h2 className="h3">Cuidados</h2><ul>
          <li>Después de tocar, pasá el limpiador por el cuerpo y el tudel.</li>
          <li>Sacá la caña, secala y guardala en un estuche de cañas.</li>
          <li>Nunca agarres el saxo de las llaves ni del tudel.</li></ul></div>
      </div>
    </>
  );
}
