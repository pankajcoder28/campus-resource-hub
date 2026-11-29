import { useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  LoaderCircle,
  LogOut,
  Plus,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'

const inputClassName =
  'mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'

async function postJson(path, body, token) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })
  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status})`)
  }

  return result
}

function AddCourses() {
  const navigate = useNavigate()
  const [token, setToken] = useState(() => localStorage.getItem('adminToken') || '')
  const [course, setCourse] = useState({
    name: '',
    description: '',
    durationYears: '3',
    totalSemesters: '6',
  })
  const [subjects, setSubjects] = useState({})
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [partialFailure, setPartialFailure] = useState(false)

  const semesterCount = Number(course.totalSemesters) || 0

  function updateSubject(semesterNumber, subjectIndex, field, value) {
    setSubjects((current) => ({
      ...current,
      [semesterNumber]: current[semesterNumber].map((subject, index) =>
        index === subjectIndex ? { ...subject, [field]: value } : subject,
      ),
    }))
  }

  function addSubject(semesterNumber) {
    setSubjects((current) => ({
      ...current,
      [semesterNumber]: [
        ...(current[semesterNumber] || []),
        { name: '', subjectCode: '', description: '' },
      ],
    }))
  }

  function removeSubject(semesterNumber, subjectIndex) {
    setSubjects((current) => ({
      ...current,
      [semesterNumber]: current[semesterNumber].filter(
        (_, index) => index !== subjectIndex,
      ),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setNotice('')
    setIsSaving(true)
    let createdCourse = false
    let currentStage = 'creating the course'

    try {
      const courseResult = await postJson(
        '/courses',
        {
          name: course.name.trim(),
          description: course.description.trim(),
          durationYears: Number(course.durationYears),
          totalSemesters: semesterCount,
        },
        token,
      )
      const savedCourse = courseResult.data.course
      createdCourse = true
      let subjectCount = 0

      for (let semesterNumber = 1; semesterNumber <= semesterCount; semesterNumber += 1) {
        currentStage = `creating semester ${semesterNumber}`
        const semesterResult = await postJson(
          '/semesters',
          {
            course: savedCourse._id,
            semesterNumber,
            name: `Semester ${semesterNumber}`,
          },
          token,
        )
        const semesterId = semesterResult.data.semester._id

        for (const subject of subjects[semesterNumber] || []) {
          currentStage = `adding a subject to semester ${semesterNumber}`
          const subjectData = {
            semester: semesterId,
            name: subject.name.trim(),
            description: subject.description.trim(),
          }
          if (subject.subjectCode.trim()) {
            subjectData.subjectCode = subject.subjectCode.trim()
          }

          await postJson('/subjects', subjectData, token)
          subjectCount += 1
        }
      }

      setNotice(
        `“${savedCourse.name}” was added with ${semesterCount} semesters and ${subjectCount} subjects.`,
      )
      setCourse({
        name: '',
        description: '',
        durationYears: '3',
        totalSemesters: '6',
      })
      setSubjects({})
    } catch (error) {
      if (createdCourse) {
        setPartialFailure(true)
        setFormError(
          `Setup stopped while ${currentStage}. The course and any earlier records were saved; avoid submitting again to prevent duplicates. ${error.message}`,
        )
      } else {
        setFormError(error.message)
      }
    } finally {
      setIsSaving(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('adminToken')
    setToken('')
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <aside className="border-b border-slate-200 bg-white px-5 py-5 lg:flex lg:min-h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          aria-label="Campus Resource Hub home"
        >
          <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-white">
            <img
              src={logo}
              alt=""
              className="absolute left-[-177%] top-[-89%] w-[710%] max-w-none"
            />
          </span>
          <span className="text-sm font-bold leading-5 text-slate-900">
            Campus Resource
            <span className="block text-blue-700">Hub</span>
          </span>
        </Link>

        <nav aria-label="Admin navigation" className="mt-6 flex gap-2 lg:mt-12 lg:flex-col">
          <Link
            to="/admin/dashboard"
            className="inline-flex min-h-11 flex-1 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 lg:flex-none"
          >
            <ArrowLeft aria-hidden="true" size={19} />
            Dashboard
          </Link>
          <Link
            to="/admin/courses/new"
            aria-current="page"
            className="inline-flex min-h-11 flex-1 items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800 lg:flex-none"
          >
            <Plus aria-hidden="true" size={19} />
            Add courses
          </Link>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 sm:py-10 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-4xl">
          <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">
                Course catalog
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Add a course
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                Set up the course structure and add subjects to each semester.
              </p>
            </div>
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <LogOut aria-hidden="true" size={17} />
                Sign out
              </button>
            )}
          </header>

          {!token && (
            <section className="mb-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700">
                  <GraduationCap aria-hidden="true" size={20} />
                </span>
                <div>
                  <h2 className="font-semibold text-slate-900">Admin sign in</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Sign in to save courses and subjects to the catalog.
                  </p>
                </div>
              </div>
              <Link
                to="/admin/login"
                state={{ from: '/admin/courses/new' }}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Go to admin sign in
              </Link>
            </section>
          )}

          {notice && (
            <p role="status" className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
              {notice}
            </p>
          )}
          {formError && (
            <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-800">
              {formError}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <fieldset
              disabled={!token || isSaving || partialFailure}
              className="space-y-6 disabled:opacity-70"
            >
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/5 sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <GraduationCap aria-hidden="true" size={21} />
                  </span>
                  <div>
                    <h2 className="font-semibold text-slate-900">Course details</h2>
                    <p className="text-sm text-slate-500">Basic information for the new course.</p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                    Course name
                    <input
                      type="text"
                      required
                      maxLength={120}
                      placeholder="e.g. Bachelor of Computer Applications"
                      value={course.name}
                      onChange={(event) =>
                        setCourse((current) => ({ ...current, name: event.target.value }))
                      }
                      className={inputClassName}
                    />
                  </label>

                  <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                    Description <span className="font-normal text-slate-400">(optional)</span>
                    <textarea
                      rows={3}
                      maxLength={1000}
                      placeholder="A short overview of this course"
                      value={course.description}
                      onChange={(event) =>
                        setCourse((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                      className={inputClassName}
                    />
                  </label>

                  <label className="text-sm font-medium text-slate-700">
                    Duration (years)
                    <input
                      type="number"
                      required
                      min="1"
                      step="1"
                      value={course.durationYears}
                      onChange={(event) =>
                        setCourse((current) => ({
                          ...current,
                          durationYears: event.target.value,
                        }))
                      }
                      className={inputClassName}
                    />
                  </label>
                  <label className="text-sm font-medium text-slate-700">
                    Total semesters
                    <input
                      type="number"
                      required
                      min="1"
                      step="1"
                      value={course.totalSemesters}
                      onChange={(event) =>
                        setCourse((current) => ({
                          ...current,
                          totalSemesters: event.target.value,
                        }))
                      }
                      className={inputClassName}
                    />
                  </label>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/5 sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <BookOpen aria-hidden="true" size={20} />
                  </span>
                  <div>
                    <h2 className="font-semibold text-slate-900">Semester subjects</h2>
                    <p className="text-sm text-slate-500">
                      Add any subjects now, or leave a semester empty to fill it in later.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {Array.from({ length: semesterCount }, (_, index) => {
                    const semesterNumber = index + 1
                    const semesterSubjects = subjects[semesterNumber] || []

                    return (
                      <article
                        key={semesterNumber}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="font-semibold text-slate-900">
                            Semester {semesterNumber}
                          </h3>
                          <button
                            type="button"
                            onClick={() => addSubject(semesterNumber)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                          >
                            <Plus aria-hidden="true" size={17} />
                            Add subject
                          </button>
                        </div>

                        {semesterSubjects.length === 0 ? (
                          <p className="mt-2 text-sm text-slate-500">No subjects added yet.</p>
                        ) : (
                          <div className="mt-4 space-y-4">
                            {semesterSubjects.map((subject, subjectIndex) => (
                              <div
                                key={`${semesterNumber}-${subjectIndex}`}
                                className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2"
                              >
                                <label className="text-sm font-medium text-slate-700">
                                  Subject name
                                  <input
                                    type="text"
                                    required
                                    maxLength={120}
                                    value={subject.name}
                                    onChange={(event) =>
                                      updateSubject(
                                        semesterNumber,
                                        subjectIndex,
                                        'name',
                                        event.target.value,
                                      )
                                    }
                                    placeholder="e.g. Programming in C"
                                    className={inputClassName}
                                  />
                                </label>
                                <label className="text-sm font-medium text-slate-700">
                                  Subject code <span className="font-normal text-slate-400">(optional)</span>
                                  <input
                                    type="text"
                                    maxLength={30}
                                    value={subject.subjectCode}
                                    onChange={(event) =>
                                      updateSubject(
                                        semesterNumber,
                                        subjectIndex,
                                        'subjectCode',
                                        event.target.value,
                                      )
                                    }
                                    placeholder="e.g. BCA-101"
                                    className={inputClassName}
                                  />
                                </label>
                                <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                                  Description <span className="font-normal text-slate-400">(optional)</span>
                                  <textarea
                                    rows={2}
                                    maxLength={1000}
                                    value={subject.description}
                                    onChange={(event) =>
                                      updateSubject(
                                        semesterNumber,
                                        subjectIndex,
                                        'description',
                                        event.target.value,
                                      )
                                    }
                                    className={inputClassName}
                                  />
                                </label>
                                <div className="sm:col-span-2">
                                  <button
                                    type="button"
                                    onClick={() => removeSubject(semesterNumber, subjectIndex)}
                                    className="inline-flex min-h-9 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                                  >
                                    <Trash2 aria-hidden="true" size={16} />
                                    Remove subject
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </article>
                    )
                  })}
                </div>
              </section>

              <div className="flex flex-wrap items-center justify-between gap-4">
                {!token && (
                  <p className="text-sm text-slate-500">Sign in above to enable saving.</p>
                )}
                {partialFailure && (
                  <p className="text-sm text-slate-500">
                    Reload this page before starting another course.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={!token || isSaving || partialFailure}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving && <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />}
                  {isSaving ? 'Saving course…' : 'Save course and subjects'}
                </button>
              </div>
            </fieldset>
          </form>
        </div>
      </main>
    </div>
  )
}

export default AddCourses
