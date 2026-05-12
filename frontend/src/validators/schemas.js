/**
 * BouziCars — Form Validation Schemas (Yup)
 */
import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
});

export const registerSchema = yup.object({
  fullname: yup.string().min(3, 'Full name must be at least 3 characters').required('Full name is required'),
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], 'Passwords must match')
    .required('Please confirm your password'),
  phone: yup.string().matches(/^\+?[0-9]{10,15}$/, 'Invalid phone number').required('Phone is required'),
});

export const contactSchema = yup.object({
  name: yup.string().min(2, 'Name is too short').required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().matches(/^\+?[0-9]{10,15}$/, 'Invalid phone number'),
  message: yup.string().min(10, 'Message must be at least 10 characters').required('Message is required'),
});

export const reservationSchema = yup.object({
  dateDebut: yup.date().min(new Date(), 'Start date cannot be in the past').required('Start date is required'),
  dateFin: yup.date()
    .min(yup.ref('dateDebut'), 'End date must be after start date')
    .required('End date is required'),
  ville: yup.string().required('City is required'),
  fullname: yup.string().min(3, 'Full name is required').required('Full name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().matches(/^\+?[0-9]{10,15}$/, 'Invalid phone number').required('Phone is required'),
  specialRequests: yup.string(),
});

export const profileSchema = yup.object({
  fullname: yup.string().min(3, 'Full name must be at least 3 characters').required('Full name is required'),
  phone: yup.string().matches(/^\+?[0-9]{10,15}$/, 'Invalid phone number').required('Phone is required'),
});

export const carSchema = yup.object({
  nom: yup.string().required('Car name is required'),
  brand: yup.string().required('Brand is required'),
  matricule: yup.string().required('Matricule is required'),
  kilometrage: yup.number().min(0).required('Kilometrage is required'),
  capacite: yup.number().min(1).max(50).required('Capacity is required'),
  prixActuel: yup.number().min(1, 'Price must be positive').required('Price is required'),
  prixReduit: yup.number().min(0).nullable(),
  gearbox: yup.string().oneOf(['MANUAL', 'AUTOMATIC']).required('Gearbox type is required'),
  airbag: yup.boolean(),
  bluetooth: yup.boolean(),
  climatisation: yup.boolean(),
  disponible: yup.boolean(),
});

export const agencySchema = yup.object({
  city: yup.string().required('City is required'),
  description: yup.string().required('Description is required'),
  address: yup.string().required('Address is required'),
  telephone: yup.string().required('Phone is required'),
  latitude: yup.number().required('Latitude is required'),
  longitude: yup.number().required('Longitude is required'),
});

export const reviewSchema = yup.object({
  rating: yup.number().min(1, 'Please select a rating').max(5).required('Rating is required'),
  comment: yup.string().min(5, 'Comment must be at least 5 characters').required('Comment is required'),
  customerName: yup.string().required('Name is required'),
});
