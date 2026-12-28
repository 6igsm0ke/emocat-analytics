/**
 * Domain types of the auth feature, described with JSDoc so editors can check usage.
 *
 * @typedef {object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} jobTitle
 * @property {'teacher' | 'manager' | 'psychologist' | 'admin'} role
 *
 * @typedef {object} LoginCredentials
 * @property {string} email
 * @property {string} password
 *
 * @typedef {object} ProfileUpdate
 * @property {string} name
 * @property {string} jobTitle
 *
 * @typedef {object} Session
 * @property {string} token
 * @property {User} user
 */

export {};
