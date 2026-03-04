import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api';
import { AuthContext } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faSpinner, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setToken } = useContext(AuthContext);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email address').required('Email is required'),
      password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const { data } = await api.post('/users/signin', values);
        // The API wraps the payload in `data: { token, user }`
        const token = data.data?.token || data.token;
        if (data.message === 'signed in successfully' || token) {
          toast.success('Welcome back!');
          setToken(token);
          localStorage.setItem('token', token);
          navigate('/');
        } else {
          toast.error(data.message || 'Login failed');
        }
      } catch (error) {
        toast.error(error.response?.data?.error || error.message || 'An error occurred during login');
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 p-8 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)]">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Welcome Back</h1>
          <p className="text-purple-100/80">Sign in to continue to Social Media</p>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-6">
          <div>
            <label className="block text-white/90 text-sm font-medium mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/50">
                <FontAwesomeIcon icon={faEnvelope} />
              </span>
              <input
                type="email"
                name="email"
                {...formik.getFieldProps('email')}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all"
                placeholder="you@example.com"
              />
            </div>
            {formik.touched.email && formik.errors.email ? (
              <div className="text-pink-300 text-sm mt-1 ml-1">{formik.errors.email}</div>
            ) : null}
          </div>

          <div>
            <label className="block text-white/90 text-sm font-medium mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/50">
                <FontAwesomeIcon icon={faLock} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                {...formik.getFieldProps('password')}
                className="w-full pl-10 pr-10 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all"
                placeholder="••••••••"
              />
              <button
                type="button"
                onMouseDown={() => setShowPassword(true)}
                onMouseUp={() => setShowPassword(false)}
                onMouseLeave={() => setShowPassword(false)}
                onTouchStart={() => setShowPassword(true)}
                onTouchEnd={() => setShowPassword(false)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-yellow-300 hover:text-yellow-200 transition-colors cursor-pointer select-none"
                title={showPassword ? 'Hide password' : 'Hold to show password'}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>
            {formik.touched.password && formik.errors.password ? (
              <div className="text-pink-300 text-sm mt-1 ml-1">{formik.errors.password}</div>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isLoading || !formik.isValid || !formik.dirty}
            className="w-full py-3 px-4 bg-white text-purple-600 font-bold rounded-xl hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
          >
            {isLoading ? <FontAwesomeIcon icon={faSpinner} spin className="text-xl" /> : 'Log In'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-white/80">
            Don't have an account?{' '}
            <Link to="/signup" className="text-white font-bold hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
