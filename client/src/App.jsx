// App.jsx for the REGISTER ADMIN + STUDENT project.
import AppRoutes from './routes/AppRoutes';
import ToastContainer from './components/common/Toast';

export default function App() {
  return (
    <>
      <AppRoutes />       {/* shows the page that matches the web address */}
      <ToastContainer />  {/* shows small popup messages */}
    </>
  );
}
