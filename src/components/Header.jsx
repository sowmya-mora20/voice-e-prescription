export default function Header() {
  return (
    <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow">
      <h1 className="font-bold text-lg">
        DR LAKSHMI HAIR AND SKIN CLINIC
      </h1>

      <div className="flex items-center gap-3">
        <span className="text-sm">Dr. Lakshmi</span>
        <img src="https://i.pravatar.cc/40" className="rounded-full" />
      </div>
    </div>
  );
}