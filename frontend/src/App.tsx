import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import NewBenchmark from './pages/NewBenchmark';
import BenchmarkDetail from './pages/BenchmarkDetail';
import ComparisonPage from './pages/ComparisonPage';

const App = () => {
	return (
		<BrowserRouter>
			<div className="min-h-screen bg-gray-50">
				<nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
					<a href="/" className="text-xl font-bold text-gray-900 no-underline">
						📊 API Benchmark Pro
					</a>
					<div className="flex gap-6">
						<a href="/" className="text-gray-600 no-underline hover:text-gray-900 font-medium">
							Dashboard
						</a>
						<a href="/new-benchmark" className="text-gray-600 no-underline hover:text-gray-900 font-medium">
							New Benchmark
						</a>
						<a href="/compare" className="text-gray-600 no-underline hover:text-gray-900 font-medium">
							Compare
						</a>
					</div>
				</nav>

				<main>
					<Routes>
						<Route path="/" element={<Dashboard />} />
						<Route path="/new-benchmark" element={<NewBenchmark />} />
						<Route path="/benchmark/:id" element={<BenchmarkDetail />} />
						<Route path="/compare" element={<ComparisonPage />} />
					</Routes>
				</main>
			</div>
		</BrowserRouter>
	);
};

export default App;
