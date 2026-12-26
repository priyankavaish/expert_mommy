import chinnaSet from '../assets/chinna-set.jpg'
import spiralCap from '../assets/priyanka-cap.jpg'
import frock from '../assets/vrinda-frock.jpg'
import sweater from '../assets/advait-sweater.jpg'
export const reviewPhoto = src => ({ frock, sweater, chinnaSet, spiralCap })[src] || src

export const defaultReviews = [
  {
    author: "Vrinda's Mom",
    photo: 'frock',
    alt: 'Vrinda wearing a handmade pink woollen frock outdoors',
    text: `Absolutely loved this beautiful handmade frock for my little one! ❤️ It’s not just gorgeous but incredibly comfortable for the baby too. The wool is so soft, cosy and gentle, making it perfect for keeping her warm without compromising on comfort. The craftsmanship, detailing and uniqueness of the frock make it truly special.

She looked absolutely adorable wearing it and received so many compliments! 🥰 It’s one of those outfits that feels extra special, not just because of how beautiful it looks, but because of the love and effort that goes into handmade pieces.

Thank you for creating such a beautiful outfit for my little girl. Definitely a piece to cherish! ❤️`,
  },
  {
    author: "Advait's Mom",
    photo: 'sweater',
    alt: 'Advait wearing a handmade cream and red striped sweater',
    text: `Hey Expert Mommy,

You are the best. My kiddo and I loved the handmade sweater, fit is perfect, it feels so warm and cosy, will order more for my son and for the family too.
Lots of love!
Thank you!!`,
  },
  {
    author: "Chinna's Aunt",
    photo: 'chinnaSet',
    alt: 'Chinna in a red crochet dress with a matching hat and booties',
    makerNote: true,
    text: 'I ordered this red dress for my niece Chinna with a matching cap and booties. She looks so cute in it! I especially love the little green details on the dress.',
  },
  {
    author: 'Priyanka',
    photo: 'spiralCap',
    alt: 'Crocheted hood with a brown, black and cream spiral and a matching face cover',
    makerNote: true,
    text: 'I ordered this cap in brown, cream and black. I like how it covers my ears and neck. The front panel covers my nose and chin too.',
  },
]
