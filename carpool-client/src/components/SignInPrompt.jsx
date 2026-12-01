export default function SignInPrompt({ feature }) {
    return (
        <div className="surface empty-state">
            <span className="eyebrow">Your carpool awaits</span>
            <h2>Let’s get you on board.</h2>
            <p>Sign in to see {feature}, or create a carpool to get started.</p>
            <a className="button button-primary" href="/#sign-in">Go to sign in <span className="button-arrow" aria-hidden="true">→</span></a>
        </div>
    );
}
