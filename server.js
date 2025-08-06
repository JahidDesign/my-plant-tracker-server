const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const admin = require('firebase-admin')
const { connectDB } = require('./db')

const plantsRoutes = require('./routes/plants')
const blogpostRoutes = require('./routes/blogpost')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
const FIREBASE_KEY_PATH = process.env.FIREBASE_KEY || './serviceAccountKey.json'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL

let serviceAccount
try {
  serviceAccount = require(FIREBASE_KEY_PATH)
} catch (error) {
  process.exit(1)
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
})

app.use(cors())
app.use(express.json())

const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const idToken = authHeader.split('Bearer ')[1]
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken)
    req.user = decodedToken
    next()
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized' })
  }
}

app.use('/plants', plantsRoutes)
app.use('/blogpost', blogpostRoutes)

app.delete('/admin/delete', verifyFirebaseToken, (req, res) => {
  const userEmail = req.user.email
  if (userEmail !== ADMIN_EMAIL) {
    return res.status(403).json({ error: 'Access denied' })
  }
  res.json({ message: 'Admin access granted' })
})

app.get('/', (req, res) => {
  res.send('Travel API running')
})

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' })
})

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Internal server error' })
})

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  })
  .catch(() => {
    process.exit(1)
  })
