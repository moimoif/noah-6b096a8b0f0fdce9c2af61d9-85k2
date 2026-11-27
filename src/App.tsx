import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import NotFound from './pages/NotFound';
import Index from './pages/Index';
import CheckPage from './pages/CheckPage';

const App = () => (
    <>
        <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/check/:id" element={<CheckPage />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
    </>
);

export default App;
