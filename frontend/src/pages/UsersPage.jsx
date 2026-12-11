import { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', mobile: '', password: '', role: 'employee' });

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/master/users');
      setUsers(data.data.users || []);
    } catch {
      toast.error('Failed to load users');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/users', form);
      toast.success('User created');
      setForm({ name: '', mobile: '', password: '', role: 'employee' });
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating user');
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.put(`/master/users/${u._id}`, { isActive: !u.isActive });
      toast.success('User updated');
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot update user');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">User Management (Owner Only)</h2>

      <form onSubmit={handleCreate} className="rounded-xl bg-white p-4 border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <input required placeholder="10-digit Mobile" maxLength={10} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <input required type="password" placeholder="Password (min 6)" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
          <option value="employee">Employee / Staff</option>
          <option value="owner">Owner / Family</option>
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
          <UserPlus className="h-4 w-4" /> Add User
        </button>
      </form>

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3">{u.mobile}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleActive(u)} className="text-xs font-medium text-blue-600 hover:underline">
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersPage;
