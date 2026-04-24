import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const BASE_URL = 'http://localhost:8081/api/users'
const IMAGE_URL = 'http://localhost:8081/uploads/'

export default function Display() {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [skillFilter, setSkillFilter] = useState('')
  const [showExpertsOnly, setShowExpertsOnly] = useState(false)
  const [editUser, setEditUser] = useState(null)

  useEffect(() => { fetchUsers() }, [])

  const fetchUsers = async () => {
    const res = await axios.get(`${BASE_URL}/all`)
    setUsers(res.data)
  }

  const handleSearch = async (value) => {
    const keyword = value !== undefined ? value : search
    if (!keyword.trim()) { fetchUsers(); return }
    const res = await axios.get(`${BASE_URL}/search?keyword=${keyword}`)
    setUsers(res.data)
  }

  const handleGenderFilter = async (gender) => {
    setGenderFilter(gender)
    if (!gender) return fetchUsers()
    const res = await axios.get(`${BASE_URL}/filter/gender?gender=${gender}`)
    setUsers(res.data)
  }

  const handleSkillFilter = async () => {
    if (!skillFilter.trim()) return fetchUsers()
    const res = await axios.get(`${BASE_URL}/filter/skill?skill=${skillFilter}`)
    setUsers(res.data)
  }

  const handleExperts = async () => {
    if (showExpertsOnly) { setShowExpertsOnly(false); fetchUsers() }
    else {
      setShowExpertsOnly(true)
      const res = await axios.get(`${BASE_URL}/experts`)
      setUsers(res.data)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return
    await axios.delete(`${BASE_URL}/${id}`)
    fetchUsers()
  }

  const handleEditSubmit = async () => {
    try {
      await axios.put(`${BASE_URL}/${editUser.id}`, editUser)
      setEditUser(null)
      fetchUsers()
    } catch (err) { alert(err.response?.data || 'Update failed') }
  }

  const getLevelStyle = (level) => {
    if (level === 'Expert') return { background: 'rgba(52,211,153,0.15)', color: '#34d399', border: '1px solid rgba(52,211,153,0.3)' }
    if (level === 'Intermediate') return { background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }
    return { background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.3)' }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', fontFamily: "'DM Sans', sans-serif", color: '#fff' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@700&display=swap');
        .orb { position: fixed; border-radius: 50%; filter: blur(100px); opacity: 0.08; pointer-events: none; z-index: 0; }
        .filter-input { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 10px 14px; color: #fff; font-size: 13px; outline: none; transition: all 0.2s; font-family: 'DM Sans', sans-serif; }
        .filter-input::placeholder { color: rgba(255,255,255,0.3); }
        .filter-input:focus { border-color: #a78bfa; background: rgba(167,139,250,0.08); }
        .filter-select { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 10px 14px; color: #fff; font-size: 13px; outline: none; font-family: 'DM Sans', sans-serif; }
        .filter-select option { background: #1a1a2e; }
        .user-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 20px; transition: all 0.2s; display: flex; flex-direction: column; }
        .user-card:hover { background: rgba(255,255,255,0.06); border-color: rgba(167,139,250,0.3); transform: translateY(-2px); }
        .action-btn { padding: 7px 16px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .edit-btn { background: rgba(251,191,36,0.15); color: #fbbf24; border: 1px solid rgba(251,191,36,0.3); }
        .edit-btn:hover { background: rgba(251,191,36,0.25); }
        .delete-btn { background: rgba(248,113,113,0.15); color: #f87171; border: 1px solid rgba(248,113,113,0.3); }
        .delete-btn:hover { background: rgba(248,113,113,0.25); }
        .filter-btn { padding: 10px 18px; border-radius: 10px; font-size: 13px; cursor: pointer; font-family: 'DM Sans', sans-serif; border: none; transition: all 0.2s; }
        .modal-input { width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 11px 14px; color: #fff; font-size: 14px; outline: none; font-family: 'DM Sans', sans-serif; box-sizing: border-box; margin-bottom: 10px; }
        .modal-input:focus { border-color: #a78bfa; }
        .modal-input option { background: #1a1a2e; }
        .skill-tag { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 500; margin: 2px; }
      `}</style>

      <div className="orb" style={{ width: 600, height: 600, background: '#7c3aed', top: -200, right: -200 }} />
      <div className="orb" style={{ width: 500, height: 500, background: '#1d4ed8', bottom: -200, left: -200 }} />

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 36 }}>
          <div>
            <p style={{ color: '#a78bfa', fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 6 }}>Dashboard</p>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 40, margin: 0, background: 'linear-gradient(135deg, #fff, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Registered Users
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginTop: 6 }}>{users.length} total users</p>
          </div>
          <button onClick={() => navigate('/')}
            style={{ background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', border: 'none', color: '#fff', padding: '12px 24px', borderRadius: 12, cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
            + Register New User
          </button>
        </div>

        {/* Filters */}
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '20px 24px', marginBottom: 28, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>

          {/* Search */}
          <div style={{ flex: 1, minWidth: 220 }}>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Search</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="filter-input" style={{ flex: 1 }} value={search}
                onChange={e => { const v = e.target.value; setSearch(v); handleSearch(v) }}
                onKeyDown={e => e.key === 'Enter' && handleSearch(search)}
                placeholder="Name or email..." />
              <button className="filter-btn" onClick={() => handleSearch(search)}
                style={{ background: 'rgba(167,139,250,0.2)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}>Search</button>
            </div>
          </div>

          {/* Gender */}
          <div>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Gender</p>
            <select className="filter-select" value={genderFilter} onChange={e => handleGenderFilter(e.target.value)}>
              <option value="">All</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Skill */}
          <div>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Skill</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="filter-input" value={skillFilter}
                onChange={e => setSkillFilter(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSkillFilter()}
                placeholder="e.g. Java" style={{ width: 120 }} />
              <button className="filter-btn" onClick={handleSkillFilter}
                style={{ background: 'rgba(167,139,250,0.2)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}>Filter</button>
            </div>
          </div>

          {/* Experts */}
          <button className="filter-btn" onClick={handleExperts}
            style={showExpertsOnly
              ? { background: 'rgba(52,211,153,0.2)', color: '#34d399', border: '1px solid rgba(52,211,153,0.4)' }
              : { background: 'transparent', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.15)' }}>
            ⭐ {showExpertsOnly ? 'Showing Experts' : 'Expert Users'}
          </button>

          {/* Reset */}
          <button className="filter-btn" onClick={() => { setSearch(''); setGenderFilter(''); setSkillFilter(''); setShowExpertsOnly(false); fetchUsers() }}
            style={{ background: 'transparent', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}>
            Reset
          </button>
        </div>

        {/* User Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {users.length === 0 ? (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 0', color: 'rgba(255,255,255,0.3)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
              <p>No users found</p>
            </div>
          ) : users.map((user) => (
            <div key={user.id} className="user-card">

              {/* Card Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <img
                  src={`${IMAGE_URL}${user.profileImage}`}
                  alt={user.fullName}
                  style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(167,139,250,0.4)', flexShrink: 0 }}
                  onError={e => e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=7c3aed&color=fff`}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: 15, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.fullName}</p>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button className="action-btn edit-btn" onClick={() => setEditUser(user)}>Edit</button>
                  <button className="action-btn delete-btn" onClick={() => handleDelete(user.id)}>Del</button>
                </div>
              </div>

              {/* Info Row */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 14, padding: '10px 0', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, margin: 0 }}>Phone</p>
                  <p style={{ fontSize: 13, margin: 0, marginTop: 2 }}>{user.phone}</p>
                </div>
                <div>
                  <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, margin: 0 }}>Gender</p>
                  <p style={{ fontSize: 13, margin: 0, marginTop: 2 }}>{user.gender}</p>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, margin: 0 }}>Hobbies</p>
                  <p style={{ fontSize: 13, margin: 0, marginTop: 2, color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.hobbies}</p>
                </div>
              </div>

              {/* Skills */}
              <div>
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Skills</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {user.skills?.map((skill, i) => (
                    <span key={i} className="skill-tag" style={getLevelStyle(skill.skillLevel)}>
                      {skill.skillName} · {skill.experienceYears}yr · {skill.skillLevel}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {editUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#13131f', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20, padding: 32, width: '100%', maxWidth: 440 }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, marginBottom: 20 }}>Edit User</h2>
            <input className="modal-input" value={editUser.fullName} onChange={e => setEditUser({ ...editUser, fullName: e.target.value })} placeholder="Full Name" />
            <input className="modal-input" value={editUser.email} onChange={e => setEditUser({ ...editUser, email: e.target.value })} placeholder="Email" />
            <input className="modal-input" value={editUser.phone} onChange={e => setEditUser({ ...editUser, phone: e.target.value })} placeholder="Phone" />
            <select className="modal-input" value={editUser.gender} onChange={e => setEditUser({ ...editUser, gender: e.target.value })}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input className="modal-input" value={editUser.hobbies} onChange={e => setEditUser({ ...editUser, hobbies: e.target.value })} placeholder="Hobbies" />
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button onClick={handleEditSubmit}
                style={{ flex: 1, padding: 12, background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                Save Changes
              </button>
              <button onClick={() => setEditUser(null)}
                style={{ flex: 1, padding: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}