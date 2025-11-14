export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-8">
        <h1 className="text-6xl font-bold">
          Dark Mode Test
        </h1>
        <p className="text-2xl">
          If you can see this text clearly on a dark background, dark mode is working! ✓
        </p>
        <div className="text-lg space-y-2">
          <p>Background should be: <strong>Very Dark Gray/Black</strong></p>
          <p>Text should be: <strong>White/Light Gray</strong></p>
        </div>
      </div>
    </div>
  );
}
