export function Avatar({ name, fallback }: { name?: string; fallback?: string }) {
  const text = (name || fallback || 'SU').slice(0, 2).toUpperCase()
  return <div className='grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'>{text}</div>
}
