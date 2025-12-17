/**
 * Facebook Connect Error Page
 *
 * Created: 2025-12-16
 * @module marketing/connect/facebook/error
 */

export default function FacebookConnectErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivy-bg p-8">
      <div className="bg-white rounded-xl shadow-lg p-10 max-w-md w-full text-center">
        <h1 className="text-2xl font-playfair text-red-600 mb-4">Facebook Connect Failed</h1>
        <p className="text-gray-600 mb-6">We could not link your Facebook account. Please try again or contact support.</p>
        <a href="/webapp/marketing/connect/facebook" className="inline-block mt-4 px-6 py-3 bg-ivy-primary text-ivy-ink font-montserrat font-semibold rounded-lg shadow hover:scale-105 transition-all duration-300">Try Again</a>
      </div>
    </div>
  );
}
