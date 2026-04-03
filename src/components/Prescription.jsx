export default function Prescription() {
  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <div className="bg-green-900 text-white p-6 rounded-xl">
        <h1 className="text-xl font-bold">
          Dr Lakshmi Hair and Skin Clinic
        </h1>
        <p className="text-sm">Hyderabad</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mt-4 text-sm">
        <p><b>Patient:</b> Priya Verma</p>
        <p><b>Date:</b> 29 Mar 2026</p>
        <p><b>Diagnosis:</b> Skin Issue</p>
        <p><b>BP:</b> 110/70</p>
      </div>

      <div className="mt-6 border-dashed border-2 p-6 text-center text-gray-400">
        Start speaking to generate Rx
      </div>

      <div className="mt-6 bg-green-100 p-4 rounded-lg text-sm">
        Avoid sunlight. Use sunscreen. Drink water.
      </div>

      <div className="flex gap-4 mt-6">
        <button className="bg-green-800 text-white px-6 py-3 rounded-xl">
          Save as PDF
        </button>

        <button className="border px-6 py-3 rounded-xl">
          Sync Pharmacy
        </button>
      </div>
    </div>
  );
}