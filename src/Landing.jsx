export default function Landing({ handlePatientLogin, handleDoctorLogin }) {
  return (
    <div className="h-screen grid grid-cols-2 font-sans">

      {/* LEFT - PATIENT */}
      <div className="flex flex-col justify-center items-center bg-gradient-to-br from-blue-600 to-blue-400 text-white">
        <h1 className="text-4xl font-bold mb-4">Patient Portal</h1>
        <p className="mb-6 text-lg">Book and manage appointments</p>

        <button
          onClick={handlePatientLogin}
          className="bg-white text-blue-600 px-6 py-3 rounded-xl shadow-lg hover:scale-105 transition"
        >
          Sign in as Patient
        </button>
      </div>

      {/* RIGHT - DOCTOR */}
      <div className="flex flex-col justify-center items-center bg-gradient-to-br from-green-600 to-green-400 text-white">
        <h1 className="text-4xl font-bold mb-4">Doctor Portal</h1>
        <p className="mb-6 text-lg">Manage prescriptions & patients</p>

        <button
          onClick={handleDoctorLogin}
          className="bg-white text-green-600 px-6 py-3 rounded-xl shadow-lg hover:scale-105 transition"
        >
          Sign in as Doctor
        </button>
      </div>

    </div>
  );
}