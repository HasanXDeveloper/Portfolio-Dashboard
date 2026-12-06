import {getOwner} from '@/lib/server/auth';
import {getDraft,getSnapshotVersions} from '@/lib/server/content';
import {listMedia} from '@/lib/server/media';
import {Login} from '@/components/admin/Login';
import {Editor} from '@/components/admin/Editor';
export const dynamic='force-dynamic';
export default async function AdminPage(){const owner=await getOwner();if(!owner)return <Login/>;return <Editor owner={owner.username} initial={{draft:getDraft(),snapshots:getSnapshotVersions(),media:listMedia()}}/>;}
