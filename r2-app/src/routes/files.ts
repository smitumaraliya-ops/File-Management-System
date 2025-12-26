import { Hono } from 'hono'
import {
  PutObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3'
import { r2 } from '../r2/client'

const files = new Hono()
const BUCKET = process.env.R2_BUCKET_NAME!


files.post('/create', async (c) => {
  const { folder, fileName, content } = await c.req.json()

  await r2.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: `${folder}/${fileName}`,
      Body: JSON.stringify(content || {}),
      ContentType: 'application/json'
    })
  )

  return c.json({ message: 'File created successfully' }, 201)
})


files.get('/read', async (c) => {
  const folder = c.req.query('folder')
  const fileName = c.req.query('fileName')

  try {
    const result = await r2.send(
      new GetObjectCommand({
        Bucket: BUCKET,
        Key: `${folder}/${fileName}`
      })
    )

    if (!result.Body) return c.json({ error: 'File not found' }, 404)
    const text = await result.Body.transformToString()

    try {
      return c.json(JSON.parse(text))
    } catch {
      return c.text(text)
    }
  } catch (err: any) {
    return c.json({ error: 'File not found' }, 404)
  }
})


files.get('/list', async (c) => {
  const folder = c.req.query('folder')

  const result = await r2.send(
    new ListObjectsV2Command({
      Bucket: BUCKET,
      Prefix: `${folder}/`
    })
  )

  const files = result.Contents?.map(obj => obj.Key) || []
  return c.json(files)
})


files.get('/folders', async (c) => {
  const result = await r2.send(
    new ListObjectsV2Command({
      Bucket: BUCKET,
      Delimiter: '/'
    })
  )

  const folders = result.CommonPrefixes?.map(prefix => prefix.Prefix) || []
  return c.json(folders)
})


files.delete('/delete', async (c) => {
  const { folder, fileName } = c.req.query()

  await r2.send(
    new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: `${folder}/${fileName}`
    })
  )

  return c.json({ message: 'File deleted successfully' })
})

export default files
