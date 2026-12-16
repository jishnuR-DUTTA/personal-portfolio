import './globals.css';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'Jishnu R Dutta — Portfolio',description:'AI, Data Science and Engineering — projects, skills and resume'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
