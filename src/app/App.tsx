import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ThemeProvider } from './theme';
import { AppLayout } from './AppLayout';
import { QueuePage } from '@/pages/QueuePage';
import { HomePage } from '@/pages/HomePage';

const router = createBrowserRouter([
	{
		path: '/',
		element: <AppLayout />,
		children: [
			{ index: true, element: <HomePage /> },
			{ path: 'queue', element: <QueuePage /> },
		],
	},
]);

export function App() {
	return (
		<ThemeProvider>
			<RouterProvider router={router} />
		</ThemeProvider>
	);
}
