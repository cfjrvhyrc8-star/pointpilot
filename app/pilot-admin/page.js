import {notFound} from 'next/navigation';
import Workspace from './workspace.js';
export const dynamic='force-dynamic';
export default function Page(){if(process.env.POINTPILOT_ADMIN!=='true')notFound();return <Workspace/>;}
