const { MongoClient, ServerApiVersion } = require('mongodb')
require('dotenv').config()

const uri = `mongodb+srv://${process.env.USER_NAME}:${process.env.USER_PASS}@plantcare.q0fkks5.mongodb.net/?retryWrites=true&w=majority&appName=plantcare`

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true
  }
})

let db
let plantsCollection
let blogpostCollection


async function connectDB() {
  try {
    await client.connect()
    db = client.db('PlantCare')
    plantsCollection = db.collection('plants')
    blogpostCollection = db.collection('blogpost')
 
    console.log('MongoDB connected')
  } catch (error) {
    console.error('Connection failed:', error.message)
    process.exit(1)
  }
}

function getPlantsCollection() {
  if (!plantsCollection) throw new Error('Plants collection not initialized')
  return plantsCollection
}

function getBlogpostCollection() {
  if (!blogpostCollection) throw new Error('Tours collection not initialized')
  return blogpostCollection
}


module.exports = {
  connectDB,
  getPlantsCollection,
  getBlogpostCollection,
  
}
