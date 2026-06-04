import MainLayout from "../layouts/MainLayout";

export default function Home() {
  return (
    <MainLayout>
      <section className="min-h-[80vh] flex items-center justify-center px-8 bg-gradient-to-br from-pink-50 to-blue-50">
        <div className="max-w-4xl text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            AI-Powered Pregnancy Risk & Pre-eclampsia Monitoring
          </h1>

          <p className="text-lg text-gray-600 mb-8">
            MaternAI Guard helps assess pregnancy risk, detect possible pre-eclampsia indicators,
            generate personalized care plans, and support doctors with AI-powered summaries.
          </p>

          <div className="flex justify-center gap-4">
            <a href="/register" className="bg-pink-600 text-white px-6 py-3 rounded-lg">
              Get Started
            </a>
            <a href="/login" className="border border-pink-600 text-pink-600 px-6 py-3 rounded-lg">
              Login
            </a>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}