type SplashScreenProps = {
  visible: boolean;
};

export function SplashScreen({ visible }: SplashScreenProps) {
  return (
    <div className={`splash-screen ${!visible ? 'splash-screen--hidden' : ''}`} aria-hidden={!visible}>
      <div className="splash-logo">in</div>
      <div className="splash-title">ProFeed</div>
      <div className="splash-bar">
        <div className="splash-bar-fill" />
      </div>
    </div>
  );
}
