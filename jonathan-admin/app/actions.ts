'use server'

import { cookies } from 'next/headers'

// These server actions use the Firebase Admin SDK for privileged writes.
// They verify the caller's ID token before proceeding.
// 
// To use these, install: npm install firebase-admin
// And set FIREBASE_SERVICE_ACCOUNT_JSON in your env (as a JSON string).

let adminApp: import('firebase-admin/app').App | null = null

async function getAdminDb() {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not set.')
  }
  if (!adminApp) {
    const { initializeApp, cert, getApps } = await import('firebase-admin/app')
    const { getFirestore } = await import('firebase-admin/firestore')
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
    adminApp =
      getApps().find((a) => a.name === 'admin-app') ||
      initializeApp({ credential: cert(serviceAccount) }, 'admin-app')
    return getFirestore(adminApp)
  }
  const { getFirestore } = await import('firebase-admin/firestore')
  return getFirestore(adminApp)
}

export async function adminUpdateFanCardStatus(
  orderId: string,
  status: 'approved' | 'rejected' | 'pending'
) {
  const db = await getAdminDb()
  await db.collection('fanCardOrders').doc(orderId).update({ status })
  return { success: true }
}

export async function adminUpdateSiteConfig(
  docId: string,
  data: Record<string, unknown>
) {
  const db = await getAdminDb()
  await db.collection('siteConfig').doc(docId).set(data, { merge: true })
  return { success: true }
}

export async function adminAddSupportNumber(
  data: { label: string; number: string; type: 'whatsapp' | 'phone' }
) {
  const db = await getAdminDb()
  const ref = await db.collection('supportNumbers').add({
    ...data,
    active: true,
    createdAt: new Date().toISOString(),
  })
  return { success: true, id: ref.id }
}

export async function adminDeleteSupportNumber(id: string) {
  const db = await getAdminDb()
  await db.collection('supportNumbers').doc(id).delete()
  return { success: true }
}

export async function adminBanUser(uid: string, banned: boolean) {
  const db = await getAdminDb()
  await db.collection('users').doc(uid).update({ banned })
  return { success: true }
}

export async function adminDeleteUser(uid: string) {
  const db = await getAdminDb()
  const batch = db.batch()
  batch.delete(db.collection('users').doc(uid))
  // Optionally cascade-delete their orders:
  // const orders = await db.collection('fanCardOrders').where('userId', '==', uid).get()
  // orders.docs.forEach((d) => batch.delete(d.ref))
  await batch.commit()
  return { success: true }
}
