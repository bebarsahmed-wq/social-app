import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faUser, faCalendarAlt, faVenusMars, faSpinner, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function Signup() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
      rePassword: '',
      dateOfBirth: '',
      gender: '',
    },
    validationSchema: Yup.object({
      name: Yup.string().min(3, 'Name must be at least 3 characters').required('Name is required'),
      email: Yup.string().email('Invalid email address').required('Email is required'),
      password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
      rePassword: Yup.string().oneOf([Yup.ref('password'), null], 'Passwords must match').required('Confirm password is required'),
      dateOfBirth: Yup.date().required('Date of birth is required'),
      gender: Yup.string().oneOf(['male', 'female'], 'Invalid gender').required('Gender is required'),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const { data } = await api.post('/users/signup', values);
        if (data.message === 'success' || data.success || data.data?.user || data.user) {
          toast.success('Account created successfully! Please log in.');
          navigate('/login');
        } else {
          toast.error(data.message || 'Signup failed');
        }
      } catch (error) {
        toast.error(error.response?.data?.error || error.response?.data?.message || 'An error occurred during signup');
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="w-full max-w-lg bg-white/10 backdrop-blur-lg border border-white/20 p-8 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] my-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Create Account</h1>
          <p className="text-purple-100/80">Join us to start connecting</p>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/90 text-sm font-medium mb-1">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/50">
                <FontAwesomeIcon icon={faUser} />
              </span>
              <input
                type="text"
                name="name"
                {...formik.getFieldProps('name')}
                className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all"
                placeholder="John Doe"
              />
            </div>
            {formik.touched.name && formik.errors.name ? <div className="text-pink-300 text-xs mt-1 ml-1">{formik.errors.name}</div> : null}
          </div>

          <div>
            <label className="block text-white/90 text-sm font-medium mb-1">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/50">
                <FontAwesomeIcon icon={faEnvelope} />
              </span>
              <input
                type="email"
                name="email"
                {...formik.getFieldProps('email')}
                className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all"
                placeholder="you@example.com"
              />
            </div>
            {formik.touched.email && formik.errors.email ? <div className="text-pink-300 text-xs mt-1 ml-1">{formik.errors.email}</div> : null}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/90 text-sm font-medium mb-1">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/50">
                  <FontAwesomeIcon icon={faLock} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  {...formik.getFieldProps('password')}
                  className="w-full pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all"
                  placeholder="••••••••"
                />
                <button type="button"
                  onMouseDown={() => setShowPassword(true)}
                  onMouseUp={() => setShowPassword(false)}
                  onMouseLeave={() => setShowPassword(false)}
                  onTouchStart={() => setShowPassword(true)}
                  onTouchEnd={() => setShowPassword(false)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-yellow-300 hover:text-yellow-200 transition-colors cursor-pointer select-none">
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                </button>
              </div>
              {formik.touched.password && formik.errors.password ? <div className="text-pink-300 text-xs mt-1 ml-1">{formik.errors.password}</div> : null}
            </div>

            <div>
              <label className="block text-white/90 text-sm font-medium mb-1">Confirm Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/50">
                  <FontAwesomeIcon icon={faLock} />
                </span>
                <input
                  type={showRePassword ? 'text' : 'password'}
                  name="rePassword"
                  {...formik.getFieldProps('rePassword')}
                  className="w-full pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all"
                  placeholder="••••••••"
                />
                <button type="button"
                  onMouseDown={() => setShowRePassword(true)}
                  onMouseUp={() => setShowRePassword(false)}
                  onMouseLeave={() => setShowRePassword(false)}
                  onTouchStart={() => setShowRePassword(true)}
                  onTouchEnd={() => setShowRePassword(false)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-yellow-300 hover:text-yellow-200 transition-colors cursor-pointer select-none">
                  <FontAwesomeIcon icon={showRePassword ? faEyeSlash : faEye} />
                </button>
              </div>
              {formik.touched.rePassword && formik.errors.rePassword ? <div className="text-pink-300 text-xs mt-1 ml-1">{formik.errors.rePassword}</div> : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/90 text-sm font-medium mb-1">Date of Birth</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/50">
                  <FontAwesomeIcon icon={faCalendarAlt} />
                </span>
                <input
                  type="date"
                  name="dateOfBirth"
                  {...formik.getFieldProps('dateOfBirth')}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all [color-scheme:dark]"
                />
              </div>
              {formik.touched.dateOfBirth && formik.errors.dateOfBirth ? <div className="text-pink-300 text-xs mt-1 ml-1">{formik.errors.dateOfBirth}</div> : null}
            </div>

            <div>
              <label className="block text-white/90 text-sm font-medium mb-1">Gender</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/50">
                  <FontAwesomeIcon icon={faVenusMars} />
                </span>
                <select
                  name="gender"
                  {...formik.getFieldProps('gender')}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all appearance-none"
                >
                  <option value="" disabled className="text-gray-800">Select Gender</option>
                  <option value="male" className="text-gray-800">Male</option>
                  <option value="female" className="text-gray-800">Female</option>
                </select>
              </div>
              {formik.touched.gender && formik.errors.gender ? <div className="text-pink-300 text-xs mt-1 ml-1">{formik.errors.gender}</div> : null}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !formik.isValid || !formik.dirty}
            className="w-full mt-6 py-3 px-4 bg-white text-purple-600 font-bold rounded-xl hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
          >
            {isLoading ? <FontAwesomeIcon icon={faSpinner} spin className="text-xl" /> : 'Sign Up'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-white/80">
            Already have an account?{' '}
            <Link to="/login" className="text-white font-bold hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
