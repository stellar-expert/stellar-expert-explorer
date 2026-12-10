import {formatWithAbbreviation, formatWithAutoPrecision} from '@stellar-expert/formatter'

/**
 * Public API plan catalogue - the single vocabulary the whole dashboard speaks, from the /pricing
 * landing to the admin plan picker. It mirrors the server's own catalogue in
 * `business-logic/billing/api-plans.js`, which is the authority: a preset plan is stored with the limits
 * published there, whatever a client sends.
 */

/**
 * @typedef {Object} PlanLimits
 * @property {Number|null} computeUnits - monthly allowance; null on a quoted plan, 0 when there is none
 * @property {Number|null} requestsPerMinute
 * @property {Number|null} requestsPerHour
 * @property {Number|null} batchSize - max items in a batch response
 */

/**
 * @typedef {Object} ApiPlan
 * @property {String} key
 * @property {String} name
 * @property {String} icon - framework icon class
 * @property {String} audience
 * @property {Number|null} price - monthly price in USD; 0 when free, null when quoted per contract
 * @property {PlanLimits} limits
 * @property {String} support
 * @property {Boolean} [custom] - limits are agreed per customer rather than published
 * @property {Boolean} [originAccess] - requests from the origins of the account are served without a key
 * @property {Boolean} [popular]
 */

/**
 * @typedef {Object} ApiPlanPrice
 * @property {Number|null} term - what one term costs, and what falls due when it renews
 * @property {Number|null} monthly - the monthly rate that works out to, for comparing terms against each other
 * @property {Number|null} full - undiscounted cost of the term: twelve months of it, on a yearly term
 * @property {Number} savings - whole percent the term saves against `full`, 0 on a monthly one
 */

/**
 * @type {ApiPlan}
 */
export const freePlan = {
    key: 'stargazer',
    name: 'Stargazer',
    icon: 'icon-star',
    audience: 'Free public endpoints for experiments and hobby projects',
    price: 0,
    limits: {computeUnits: 0, requestsPerMinute: 60, requestsPerHour: 800, batchSize: 25},
    endpoints: 'Free Mainnet + All Testnet endpoints',
    support: 'Community'
}

/**
 * @type {ApiPlan[]}
 */
export const paidPlans = [
    {
        key: 'navigator',
        name: 'Navigator',
        icon: 'icon-rocket',
        audience: 'For personal use and research',
        price: 40,
        yearlyPrice: 384,
        limits: {computeUnits: 3_000_000, requestsPerMinute: 60, requestsPerHour: 1800, batchSize: 100},
        endpoints: 'All API endpoints',
        support: 'Email'
    },
    {
        key: 'observer',
        name: 'Observer',
        icon: 'icon-zoom-in',
        audience: 'For production apps with steady traffic',
        price: 180,
        yearlyPrice: 1620,
        limits: {computeUnits: 8_000_000, requestsPerMinute: 240, requestsPerHour: 7200, batchSize: 200},
        endpoints: 'All API endpoints',
        support: 'Email'
    },
    {
        key: 'astronomer',
        name: 'Astronomer',
        icon: 'icon-bright-star',
        audience: 'For data-heavy services, indexers and apps',
        price: 340,
        yearlyPrice: 2856,
        limits: {computeUnits: 20_000_000, requestsPerMinute: 480, requestsPerHour: 18000, batchSize: 1000},
        endpoints: 'All API endpoints',
        support: 'Email',
        originAccess: true,
        popular: true
    },
    {
        key: 'cosmographer',
        name: 'Cosmographer',
        icon: 'icon-spiral',
        audience: 'Fully customizable limits, private endpoints, dedicated support',
        price: null,
        yearlyPrice: null,
        limits: {computeUnits: null, requestsPerMinute: null, requestsPerHour: null, batchSize: null},
        endpoints: 'All API endpoints',
        support: 'Priority',
        originAccess: true,
        custom: true
    }
]

/**
 * Every plan a customer can move between, cheapest first
 * @type {ApiPlan[]}
 */
export const allPlans = [freePlan, ...paidPlans]

/**
 * @param {String} key
 * @return {ApiPlan|undefined}
 */
export function findPlan(key) {
    return allPlans.find(plan => plan.key === key)
}

/**
 * Everything a card needs to quote one term of a plan
 * @param {ApiPlan} plan
 * @param {'month'|'year'} [period]
 * @return {ApiPlanPrice} - the figures are null for a free plan and for one quoted per contract alike
 */
export function resolvePlanPrice({price, yearlyPrice}, period = 'month') {
    if (!price)
        return {term: price, monthly: price, full: price, savings: 0}
    if (period !== 'year')
        return {term: price, monthly: price, full: price, savings: 0}
    const full = price * 12
    return {
        term: yearlyPrice,
        //cents matter here - a year divided by twelve rarely lands on a whole dollar
        monthly: Math.round(yearlyPrice / 12 * 100) / 100,
        full,
        //rounded down, so the figure advertised is never more than the discount actually given
        savings: Math.floor((1 - yearlyPrice / full) * 100)
    }
}

/**
 * The best yearly saving in the catalogue - what a "save up to" line advertises
 * @type {Number}
 */
export const maxYearlySavings = Math.max(...paidPlans.map(plan => resolvePlanPrice(plan, 'year').savings))

/**
 * A price as it is quoted: whole dollars stay whole, a monthly rate derived from a year keeps its cents
 * @param {Number} amount
 * @return {String}
 */
export function formatPrice(amount) {
    return amount % 1 ? amount.toFixed(2) : formatWithAutoPrecision(amount)
}

/**
 * An amount charged or quoted, to the cent
 * @param {Number} amount
 * @param {String} [currency] - ISO code; every catalogue price is in USD
 * @return {String}
 */
export function formatAmount(amount, currency = 'USD') {
    const value = Math.abs(amount || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})
    const sign = amount < 0 ? '−' : ''
    return currency === 'USD' ? `${sign}$${value}` : `${sign}${value} ${currency}`
}

/**
 * The plan an account is on
 * @param {{subscription: {plan: String}}} [account]
 * @return {ApiPlan|undefined} - undefined only for a stored plan that is not in the catalogue
 */
export function resolveAccountPlan(account) {
    const plan = account?.subscription?.plan
    return plan ? findPlan(plan) : freePlan
}

/**
 * What a stored subscription allows
 * @param {{limits: PlanLimits}} [subscription]
 * @return {PlanLimits}
 */
export function resolveSubscriptionLimits(subscription) {
    const {limits} = subscription || {}
    return {
        computeUnits: limits?.computeUnits ?? 0,
        requestsPerMinute: limits?.requestsPerMinute ?? 0,
        requestsPerHour: limits?.requestsPerHour ?? 0,
        batchSize: limits?.batchSize ?? 0
    }
}

/**
 * Compact form of what a subscription allows
 * @param {{}} subscription - as stored
 * @return {String} - empty when the record carries no limits at all
 */
export function describeSubscriptionLimits(subscription) {
    const limits = resolveSubscriptionLimits(subscription)
    const parts = []
    if (limits.computeUnits) {
        parts.push(`${formatWithAbbreviation(limits.computeUnits)}/mo`)
    }
    if (limits.requestsPerMinute) {
        parts.push(`${formatWithAutoPrecision(limits.requestsPerMinute)} req/min`)
    }
    if (limits.requestsPerHour) {
        parts.push(`${formatWithAutoPrecision(limits.requestsPerHour)} req/h`)
    }
    return parts.join(' · ')
}

/**
 * One line naming what a catalogue plan grants, for a picker that has no room for the full list
 * @param {ApiPlan} plan
 * @return {String}
 */
export function describePlanShort(plan) {
    return describeSubscriptionLimits(plan)
}

/**
 * Format one limit for display - a quoted plan advertises "Custom", an absent allowance shows a dash
 * @param {Number|null} value
 * @param {Boolean} [custom]
 * @return {String}
 * @private
 */
function describeLimit(value, custom) {
    if (custom)
        return 'Custom'
    if (!value)
        return '—'
    return formatWithAutoPrecision(value)
}

/**
 * The published limits of a plan, as the lines shown on a plan card
 * @param {ApiPlan} plan
 * @return {{value?: String, label: String}[]} - a row without a `value` reads as a whole phrase
 * highlights only the figures it actually quotes
 */
export function describePlanLimits({price, limits, support, endpoints, custom, originAccess}) {
    const rows = []
    //the free tier has no allowance to quote
    if (custom || limits.computeUnits) {
        rows.push({value: describeLimit(limits.computeUnits, custom), label: 'compute units / month'})
    }
    rows.push(
        {value: describeLimit(limits.requestsPerMinute, custom), label: 'requests / minute'},
        {value: describeLimit(limits.requestsPerHour, custom), label: 'requests / hour'},
        {value: describeLimit(limits.batchSize, custom), label: 'max records per batch'}
    )
    if (endpoints) {
        rows.push({label: endpoints})
    }
    //the free endpoints take neither a key nor an origin
    if (price !== 0) {
        rows.push({label: originAccess ? 'Access by key and origin' : 'Access by API key'})
    }
    rows.push({label: `${support} support`})
    return rows
}