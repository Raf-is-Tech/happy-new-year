import styles from "./site-credit.module.css";

export function SiteCredit() {
  return (
    <footer className={styles.credit}>
      <p>© 2027 <a href="https://rafstech-portfolio.vercel.app/" target="_blank" rel="noopener noreferrer">RAFSTECH</a></p>
    </footer>
  );
}
