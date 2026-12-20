import { authConfigured, getSession, signIn, signOut } from "@/auth";

export async function UserMenu() {
  const session = await getSession();
  if (!authConfigured()) return null;
  const btn = "rounded-md border border-line px-3 py-1.5 text-sm hover:bg-accent-wash";

  if (session?.user) {
    return (
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
        className="flex items-center gap-3"
      >
        <span className="hidden text-sm text-ink-2 sm:inline">{session.user.email}</span>
        <button className={btn}>Sign out</button>
      </form>
    );
  }

  return (
    <form
      action={async () => {
        "use server";
        await signIn("google");
      }}
    >
      <button className={btn}>Owner sign in</button>
    </form>
  );
}
