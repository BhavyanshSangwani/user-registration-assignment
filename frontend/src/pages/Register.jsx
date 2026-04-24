import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const BASE_URL = 'http://localhost:8081/api/users'

export default function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', password: '',
    confirmPassword: '', gender: '', hobbies: [], profileImage: null,
  })
  const [skills, setSkills] = useState([{ skillName: '', experienceYears: '' }])
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)

  const hobbiesList = ['Cricket', 'Reading', 'Gaming', 'Music', 'Cooking', 'Travelling']

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleHobby = (hobby) => {
    const updated = formData.hobbies.includes(hobby)
      ? formData.hobbies.filter(h => h !== hobby)
      : [...formData.hobbies, hobby]
    setFormData({ ...formData, hobbies: updated })
  }

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData({ ...formData, profileImage: file })
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleSkillChange = (index, field, value) => {
    const updated = [...skills]
    updated[index][field] = value
    setSkills(updated)
  }

  const addSkill = () => setSkills([...skills, { skillName: '', experienceYears: '' }])
  const removeSkill = (index) => { if (skills.length > 1) setSkills(skills.filter((_, i) => i !== index)) }

  const getLevel = (years) => {
    if (years <= 1) return 'Beginner'
    if (years <= 4) return 'Intermediate'
    return 'Expert'
  }

  const validate = () => {
    const e = {}
    if (!formData.fullName.trim()) e.fullName = 'Required'
    if (!formData.email.trim()) e.email = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Invalid email'
    if (!formData.phone.trim()) e.phone = 'Required'
    else if (!/^\d{10}$/.test(formData.phone)) e.phone = 'Must be 10 digits'
    if (!formData.password.trim()) e.password = 'Required'
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match'
    if (!formData.gender) e.gender = 'Select gender'
    if (!formData.profileImage) e.profileImage = 'Required'
    if (skills.some(s => !s.skillName.trim() || !s.experienceYears)) e.skills = 'Fill all skill fields'
    const names = skills.map(s => s.skillName.toLowerCase())
    if (new Set(names).size !== names.length) e.skills = 'Duplicate skills not allowed'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const imageForm = new FormData()
      imageForm.append('image', formData.profileImage)
      const imageRes = await axios.post(`${BASE_URL}/upload-image`, imageForm)

      await axios.post(`${BASE_URL}/register`, {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        gender: formData.gender,
        hobbies: formData.hobbies.join(', '),
        profileImage: imageRes.data,
        skills: skills.map(s => ({ skillName: s.skillName, experienceYears: parseInt(s.experienceYears) }))
      })
      alert('Registered successfully!')
      navigate('/display')
    } catch (err) {
      alert(err.response?.data || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f0c29', fontFamily: "'DM Sans', sans-serif", position: 'relative', overflow: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@700&display=swap');
        .orb { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.15; pointer-events: none; }
        .field input, .field select { width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 12px 16px; color: #fff; font-size: 14px; outline: none; transition: all 0.2s; font-family: 'DM Sans', sans-serif; }
        .field input::placeholder { color: rgba(255,255,255,0.3); }
        .field input:focus, .field select:focus { border-color: #a78bfa; background: rgba(167,139,250,0.08); box-shadow: 0 0 0 3px rgba(167,139,250,0.15); }
        .field select option { background: #1a1a2e; color: #fff; }
        .error-text { color: #f87171; font-size: 12px; margin-top: 4px; }
        .skill-badge { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        .badge-beginner { background: rgba(96,165,250,0.2); color: #60a5fa; }
        .badge-intermediate { background: rgba(251,191,36,0.2); color: #fbbf24; }
        .badge-expert { background: rgba(52,211,153,0.2); color: #34d399; }
        .submit-btn { width: 100%; padding: 14px; background: linear-gradient(135deg, #7c3aed, #a78bfa); border: none; border-radius: 12px; color: #fff; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.3s; font-family: 'DM Sans', sans-serif; letter-spacing: 0.5px; }
        .submit-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(124,58,237,0.4); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .hobby-chip { padding: 8px 16px; border-radius: 50px; border: 1px solid rgba(255,255,255,0.15); color: rgba(255,255,255,0.6); font-size: 13px; cursor: pointer; transition: all 0.2s; background: transparent; font-family: 'DM Sans', sans-serif; }
        .hobby-chip.active { background: rgba(167,139,250,0.2); border-color: #a78bfa; color: #a78bfa; }
        .nav-btn { padding: 10px 20px; border-radius: 10px; border: 1px solid rgba(167,139,250,0.4); color: #a78bfa; background: transparent; cursor: pointer; font-size: 13px; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .nav-btn:hover { background: rgba(167,139,250,0.1); }
        input[type="file"] { display: none; }
        .file-label { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 12px; border: 1px dashed rgba(255,255,255,0.2); border-radius: 12px; cursor: pointer; color: rgba(255,255,255,0.5); font-size: 13px; transition: all 0.2s; }
        .file-label:hover { border-color: #a78bfa; color: #a78bfa; }
      `}</style>

      {/* Background orbs */}
      <div className="orb" style={{ width: 500, height: 500, background: '#7c3aed', top: -100, left: -100 }} />
      <div className="orb" style={{ width: 400, height: 400, background: '#2563eb', bottom: -100, right: -100 }} />
      <div className="orb" style={{ width: 300, height: 300, background: '#db2777', top: '40%', left: '60%' }} />

      <div style={{ maxWidth: 680, margin: '0 auto', padding: '40px 20px', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
          <div>
            <p style={{ color: '#a78bfa', fontSize: 13, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 6 }}>New Entry</p>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: 36, margin: 0, lineHeight: 1.1 }}>User Registration</h1>
          </div>
          <button className="nav-btn" onClick={() => navigate('/display')}>View All Users →</button>
        </div>

        {/* Form Card */}
        <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 24, padding: '40px' }}>
          <form onSubmit={handleSubmit}>

            {/* Profile Image */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ position: 'relative', display: 'inline-block' }}>
                {imagePreview ? (
                  <img src={imagePreview} alt="preview" style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', border: '3px solid #a78bfa' }} />
                ) : (
                  <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'rgba(167,139,250,0.15)', border: '2px dashed rgba(167,139,250,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>👤</div>
                )}
              </div>
              <div style={{ marginTop: 12 }}>
                <label htmlFor="imageInput" className="file-label" style={{ maxWidth: 200, margin: '0 auto' }}>
                  📷 Upload Photo
                </label>
                <input id="imageInput" type="file" accept="image/*" onChange={handleImage} />
              </div>
              {errors.profileImage && <p className="error-text" style={{ textAlign: 'center' }}>{errors.profileImage}</p>}
            </div>

            {/* Two column grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div className="field">
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Full Name</label>
                <input name="fullName" value={formData.fullName} onChange={handleChange} placeholder="John Doe" />
                {errors.fullName && <p className="error-text">{errors.fullName}</p>}
              </div>
              <div className="field">
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Email</label>
                <input name="email" value={formData.email} onChange={handleChange} placeholder="john@email.com" />
                {errors.email && <p className="error-text">{errors.email}</p>}
              </div>
              <div className="field">
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Phone</label>
                <input name="phone" value={formData.phone} onChange={handleChange} placeholder="10 digit number" />
                {errors.phone && <p className="error-text">{errors.phone}</p>}
              </div>
              <div className="field">
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors.gender && <p className="error-text">{errors.gender}</p>}
              </div>
              <div className="field">
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Password</label>
                <input name="password" type="password" value={formData.password} onChange={handleChange} placeholder="••••••••" />
                {errors.password && <p className="error-text">{errors.password}</p>}
              </div>
              <div className="field">
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Confirm Password</label>
                <input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" />
                {errors.confirmPassword && <p className="error-text">{errors.confirmPassword}</p>}
              </div>
            </div>

            {/* Hobbies */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 12 }}>Hobbies</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {hobbiesList.map(h => (
                  <button type="button" key={h} onClick={() => handleHobby(h)}
                    className={`hobby-chip ${formData.hobbies.includes(h) ? 'active' : ''}`}>{h}</button>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div style={{ marginBottom: 28 }}>
              <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 12 }}>Skills & Experience</label>
              {skills.map((skill, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'center' }}>
                  <div className="field" style={{ flex: 1 }}>
                    <input placeholder="Skill (e.g. Java)" value={skill.skillName}
                      onChange={e => handleSkillChange(i, 'skillName', e.target.value)} />
                  </div>
                  <div className="field" style={{ width: 100 }}>
                    <input type="number" min="0" placeholder="Yrs" value={skill.experienceYears}
                      onChange={e => handleSkillChange(i, 'experienceYears', e.target.value)} />
                  </div>
                  {skill.experienceYears && (
                    <span className={`skill-badge badge-${getLevel(parseInt(skill.experienceYears)).toLowerCase()}`}>
                      {getLevel(parseInt(skill.experienceYears))}
                    </span>
                  )}
                  <button type="button" onClick={() => removeSkill(i)}
                    style={{ background: 'rgba(248,113,113,0.15)', border: 'none', color: '#f87171', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', fontSize: 16 }}>✕</button>
                </div>
              ))}
              {errors.skills && <p className="error-text">{errors.skills}</p>}
              <button type="button" onClick={addSkill}
                style={{ marginTop: 8, background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.3)', color: '#a78bfa', padding: '8px 18px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
                + Add Skill
              </button>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Registering...' : 'Register User'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}