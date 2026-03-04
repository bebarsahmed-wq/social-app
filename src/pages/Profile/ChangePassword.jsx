import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useState, useContext } from 'react';
import Navbar from '../../components/Layout/Navbar';
import api from '../../api';
import toast from 'react-hot-toast';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { AuthContext } from '../../context/AuthContext';

export default function ChangePassword() {
  const [isLoading, setIsLoading] = useState(false);
  const { setToken } = useContext(AuthContext);

  const formik = useFormik({
    initialValues: {
      password: '',
      newPassword: '',
    },
    validationSchema: Yup.object({
      password: Yup.string().required('Current password is required'),
      newPassword: Yup.string().min(6, 'Password must be at least 6 characters').required('New password is required'),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const { data } = await api.patch('/users/change-password', values);
        toast.success('Password changed successfully');
        if (data.token) {
          setToken(data.token);
          localStorage.setItem('token', data.token);
        }
        formik.resetForm();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to change password');
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      <Navbar />
      
      <main className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <FontAwesomeIcon icon={faLock} className="text-purple-500 mr-3" />
            Change Password
          </h1>

          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">Current Password</label>
              <input
                type="password"
                name="password"
                {...formik.getFieldProps('password')}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all text-gray-800"
                placeholder="••••••••"
              />
              {formik.touched.password && formik.errors.password && (
                <div className="text-red-500 text-xs mt-1 ml-1">{formik.errors.password}</div>
              )}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">New Password</label>
              <input
                type="password"
                name="newPassword"
                {...formik.getFieldProps('newPassword')}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all text-gray-800"
                placeholder="••••••••"
              />
              {formik.touched.newPassword && formik.errors.newPassword && (
                <div className="text-red-500 text-xs mt-1 ml-1">{formik.errors.newPassword}</div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || !formik.isValid || !formik.dirty}
              className="w-full mt-6 py-3 px-4 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {isLoading ? <FontAwesomeIcon icon={faSpinner} spin className="text-xl" /> : 'Update Password'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
