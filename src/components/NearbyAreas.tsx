import Link from "next/link";
import { nearby, type NearbyPlace } from "@/lib/site";
import styles from "./NearbyAreas.module.css";

function PlaceList({ places }: { places: NearbyPlace[] }) {
  return (
    <ul className={styles.list} role="list">
      {places.map((p) => (
        <li key={p.name} className={styles.row}>
          <span className={styles.name}>
            {p.href ? <Link href={p.href}>{p.name}</Link> : p.name}
          </span>
          <span className={styles.distance}>{p.distance}</span>
        </li>
      ))}
    </ul>
  );
}

export default function NearbyAreas({ headingClass }: { headingClass: string }) {
  return (
    <section className={styles.section}>
      <div className="container">
        <div className="wthree-heading">
          <h2 className={headingClass}>Where we are</h2>
        </div>
        <p className={styles.intro}>
          The Elisabeth Gauba School is a nursery, kindergarten and primary school (Nursery to Class V) in Central Delhi. The campus is on Kali Bari Marg near President&apos;s Estate, next to Dr. RML Hospital and a short walk from Gole Market. Connaught Place is under 2 km away.
        </p>
        <h3 className={styles.sub}>Nearby</h3>
        <PlaceList places={nearby.close} />
        <h3 className={styles.sub}>From South Delhi</h3>
        <PlaceList places={nearby.further} />
        <p className={styles.caption}>
          Distances are approximate and measured in a straight line from the school gate.
        </p>
      </div>
    </section>
  );
}
