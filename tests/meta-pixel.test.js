import test from 'node:test'
import assert from 'node:assert/strict'
import {
  contactEventParameters,
  hasMetaPixelConsent,
  productContentItem,
  productEventParameters,
} from '../src/analytics/metaPixel.js'

const product = { id: 'p1', name: 'Handmade cardigan', price: 1199 }

test('Meta Pixel requires an explicit accepted consent preference', () => {
  const storage = value => ({ getItem: () => value })
  assert.equal(hasMetaPixelConsent(storage('accepted')), true)
  assert.equal(hasMetaPixelConsent(storage('denied')), false)
  assert.equal(hasMetaPixelConsent(storage(null)), false)
  assert.equal(hasMetaPixelConsent(undefined), false)
})

test('product events include IDs, names, price and INR currency', () => {
  const parameters = productEventParameters([productContentItem(product)])
  assert.deepEqual(parameters, {
    content_type: 'product',
    content_ids: ['p1'],
    content_name: 'Handmade cardigan',
    contents: [{ id: 'p1', quantity: 1, item_price: 1199 }],
    value: 1199,
    currency: 'INR',
  })
})

test('WhatsApp contact events support multiple products and custom enquiries', () => {
  const parameters = contactEventParameters([
    productContentItem(product),
    productContentItem({ id: 'p2', name: 'Crochet hat', price: 499 }),
  ])
  assert.equal(parameters.contact_method, 'WhatsApp')
  assert.deepEqual(parameters.content_ids, ['p1', 'p2'])
  assert.equal(parameters.content_name, 'Handmade cardigan, Crochet hat')
  assert.equal(parameters.value, 1698)
  assert.equal(parameters.currency, 'INR')
  assert.deepEqual(contactEventParameters([]), { contact_method: 'WhatsApp' })
})
