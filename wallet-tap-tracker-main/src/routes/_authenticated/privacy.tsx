import { createFileRoute } from "@tanstack/react-router";

import { Screen } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/privacy")({
  head: () => pageHead("Privacy Policy", "How MY WALLET handles your information."),
  component: Privacy,
});

// Draft wording that describes what the app stores today; the owner should replace it with their own.
const SECTIONS = [
  {
    title: "Information We Collect",
    body: "The details you give when you create your account — name, age, phone number and email — plus the entries and settings you save in the app.",
  },
  {
    title: "How We Use Your Data",
    body: "To sign you in, show your balance and entries, and remember your settings.",
  },
  {
    title: "Security & Encryption",
    body: "Your password is never stored in readable form, and your entries can only be read by your own account.",
  },
  {
    title: "Your Rights & Choices",
    body: "You can see your details on the Me screen and delete any entry you added.",
  },
];

function Privacy() {
  return (
    <Screen title="Privacy Policy" backTo="/about">
      <ol className="glass list-decimal space-y-6 rounded-[2rem] py-7 pr-6 pl-12 text-xl leading-snug">
        {SECTIONS.map(({ title, body }) => (
          <li key={title} className="marker:font-bold">
            <span className="font-bold">{title}:</span> {body}
          </li>
        ))}
      </ol>
    </Screen>
  );
}
