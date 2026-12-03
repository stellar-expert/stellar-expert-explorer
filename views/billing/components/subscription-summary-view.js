import React from 'react'
import cn from 'classnames'
import {UtcTimestamp} from '@stellar-expert/ui-framework'
import {describePlanShort, describeSubscriptionLimits, findPlan, resolveAccountPlan}
    from '../../../business-logic/billing/api-plans'
import {describeDays, getDaysLeft} from '../utils/date-resolver'
import SubscriptionTermView from './subscription-term-view'

/**
 * Badge style per Paddle subscription status
 */
const providerStatusStyles = {
    active: 'billing-badge',
    trialing: 'billing-badge',
    past_due: 'billing-badge pending'
}

/**
 * Read-only summary of an account subscription - the plan and what it allows, how much of the paid term
 * is spent, and when it runs out
 * @param {{subscription: {}}} [account]
 * @param {Boolean} [compact] - a couple of lines without the term progress, for a list row
 */
export default function SubscriptionSummaryView({account, compact}) {
    const {subscription} = account || {}
    //no stored subscription means the free plan, which has no term and never expires
    const catalogue = resolveAccountPlan(account)
    const {from, to} = subscription || {}
    const limits = subscription ? describeSubscriptionLimits(subscription) : describePlanShort(catalogue)
    const badges = <>
        <ProviderBadgeView subscription={subscription}/>
        {!!subscription?.complimentary && <code className="text-tiny nowrap billing-badge"
                                                title="Given away by staff - ends with its term, nobody is billed">
            free months
        </code>}
        {!!subscription?.billedPlan && <code className="text-tiny nowrap billing-badge"
                                             title={`Assigned by staff - Paddle bills the ${findPlan(subscription.billedPlan)?.name || subscription.billedPlan} plan`}>
            staff plan
        </code>}
    </>
    const expiry = subscription ? <><UtcTimestamp date={to} dateOnly/>&nbsp;· {describeTerm(to)}</> : 'no expiry'

    if (compact)
        return <div className="billing-subscription-compact">
            <div>
                <strong className="nowrap">{catalogue?.name || subscription?.plan}</strong>&nbsp;
                {/*a list row is narrow - the limits wrap rather than run past the card*/}
                <span className="dimmed text-small">
                    {limits || (catalogue?.custom ? 'Custom options' : null)}
                </span>
            </div>
            <div>
                {badges} <span className="dimmed text-tiny nowrap">{expiry}</span>
            </div>
        </div>

    return <div className="card card-blank billing-card billing-subscription micro-space">
        <div className="dual-layout">
            <strong className="nowrap">{catalogue?.name || subscription?.plan}</strong>
            <span className="dimmed text-small nano-space nowrap">
                {limits || (catalogue?.custom ? 'Custom options' : null)}
            </span>
        </div>
        <SubscriptionTermView from={from} to={to}/>
        <div className="dual-layout">
            <div>{badges}</div>
            <span className="dimmed text-tiny text-right">{expiry}</span>
        </div>
    </div>
}

/**
 * Marks a subscription the customer bought and pays for through Paddle
 * @param {{provider: String, paddle: {status: String}}} [subscription]
 * @return {JSX.Element|null}
 */
export function ProviderBadgeView({subscription}) {
    if (subscription?.provider !== 'paddle')
        return null
    const status = subscription.paddle?.status || 'active'
    return <code className={cn('text-tiny nowrap', providerStatusStyles[status] || 'billing-badge inactive')}
                 title="Paid through Paddle - the customer manages it from their dashboard">
        paddle · {status.replace(/_/g, ' ')}
    </code>
}

/**
 * How much of the term is left, in the words that fit the case
 * @param {Number} to
 * @return {String}
 */
function describeTerm(to) {
    if (to < Date.now())
        return 'expired'
    const daysLeft = getDaysLeft(to)
    if (!daysLeft)
        return 'last day'
    return `${describeDays(daysLeft)} left`
}
