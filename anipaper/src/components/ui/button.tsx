export function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) { return <button {...props} className={'rounded bg-cyan-500 px-3 py-2 text-black ' + (props.className ?? '')} />; }
