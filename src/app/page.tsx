import { redirect } from "next/navigation";

// The portal has no landing page; the dashboard is the home screen.
export default function Home() {
  redirect("/dashboard");
}
