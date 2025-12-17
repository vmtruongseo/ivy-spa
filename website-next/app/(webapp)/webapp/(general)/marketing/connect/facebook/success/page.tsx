/**
 * Facebook Connect Success Page
 *
 * Created: 2025-12-16
 * @module marketing/connect/facebook/success
 */

export default function FacebookConnectSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivy-bg p-8">
      <div className="bg-white rounded-xl shadow-lg p-10 max-w-md w-full text-center">
        <h1 className="text-2xl font-playfair text-ivy-primary mb-4">Facebook Connected!</h1>
        <p className="text-gray-600 mb-6">Your Facebook account has been successfully linked to IVY Spa.</p>
        <a href="/" className="inline-block mt-4 px-6 py-3 bg-ivy-primary text-ivy-ink font-montserrat font-semibold rounded-lg shadow hover:scale-105 transition-all duration-300">Back to Home</a>
      </div>
    </div>
  );
}
