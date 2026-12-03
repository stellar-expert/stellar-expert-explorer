import React from 'react'
import {
    Amount,
    UtcTimestamp,
    InfoTooltip as Info,
    withErrorBoundary,
    AccountAddress
} from '@stellar-expert/ui-framework'
import {formatWithPrecision} from '@stellar-expert/formatter'
import AuthorizationFlags from '../account/account-authorization-flags-view'
import LockStatus from '../account/account-lock-status-view'
import AssetPriceChange from './asset-price-change'

function formatTrustlines({total, authorized, funded}) {
    return <>
        {formatWithPrecision(total || 0, 0)}
        {(authorized > 0 || funded > 0) && <>&nbsp;total</>}
        {/*{authorized > 0 && <> / {formatWithPrecision(authorized||0, 0)}&nbsp;authorized</>}*/}
        {funded > 0 && <> / {formatWithPrecision(funded || 0, 0)}&nbsp;funded</>}
    </>
}

/**
 * USD-denominated value, styled after the current price row
 * @param {number} value - Value in USD
 * @param {number} digits - Max number of decimal digits to display
 */
function UsdValue({value, digits}) {
    return <span className="nowrap">
        {formatWithPrecision(value, digits)}&thinsp;<span className="text-small dimmed">USD</span>
    </span>
}

export default withErrorBoundary(function AssetSummaryView({asset}) {
    const {descriptor, issuerInfo} = asset
    return <dl>
        {!!asset.contract && <>
            <dt>Soroban Contract:</dt>
            <dd><AccountAddress account={asset.contract}/></dd>
        </>}
        {!!asset.rating && <>
            <dt>Rating:</dt>
            <dd>{(asset.rating.average || 0).toFixed(1)}
                <Info>Composite rating based on asset age, established trustlines, weekly trading volume,
                    payments and trades count.</Info>
            </dd>
        </>}
        {asset.supply > 0 && <>
            <dt>Total supply:</dt>
            <dd>
                <Amount amount={asset.supply} round asset={descriptor} adjust/>
                <Info link="https://www.stellar.org/developers/guides/concepts/assets.html">Total number of
                    asset tokens emitted by the issuing account.</Info>
            </dd>
        </>}
        {asset.fee_pool > 0 && <>
            <dt>Locked in fee pool:</dt>
            <dd>
                <Amount amount={asset.fee_pool} round asset={descriptor} adjust/>
                <Info link="https://www.stellar.org/developers/guides/concepts/fees.html#fee-pool">Number of lumens that
                    have been paid in fees. This number is added to the inflation pool and reset to 0 each time
                    inflation runs.</Info>
            </dd>
        </>}
        {asset.reserve > 0 && <>
            <dt>Reserved amount:</dt>
            <dd>
                <Amount amount={asset.reserve} round asset={descriptor} adjust/>
                <Info link="https://www.stellar.org/developers/guides/lumen-supply-metrics.html">Total number of
                    inactive lumens (burned, locked in escrow, held on SDF operational accounts, etc.)</Info>
            </dd>
            <dt>Circulating supply:</dt>
            <dd>
                <Amount amount={asset.supply - asset.reserve - asset.fee_pool} round asset={descriptor}
                        decimals={asset.decimals} adjust/>
                <Info link="https://www.stellar.org/developers/guides/lumen-supply-metrics.html">Total number of
                    lumens in circulation.
                </Info>
            </dd>
        </>}
        {asset.created > 0 && <>
            <dt>First transaction:</dt>
            <dd><UtcTimestamp date={asset.created}/>
                <Info>The timestamp of the first asset transaction, referred as "asset birthday".</Info>
            </dd>
        </>}
        <dt>Trustlines:</dt>
        <dd>{formatTrustlines(asset.trustlines)}
            <Info link="https://www.stellar.org/developers/guides/concepts/assets.html#trustlines">Total
                number of accounts that established asset trustlines. Trustlines track the limit for which
                an account trusts the issuing account and the amount of credit from the issuing account
                held.</Info>
        </dd>
        {asset.median_balance > 0 && <>
            <dt>Median balance:</dt>
            <dd><Amount asset={descriptor} amount={asset.median_balance} adjust/>
                <Info>Median asset balance value calculated from all asset holders.</Info>
            </dd>
        </>}
        <dt>Total payments count:</dt>
        <dd>
            {formatWithPrecision(asset.payments || 0, 0)}
            <Info>Total count of all payments with the asset recorded on the ledger.</Info>
        </dd>
        {asset.trades > 0 && <>
            <dt>Total trades count:</dt>
            <dd>
                {formatWithPrecision(asset.trades || 0, 0)}
                <Info>Total count of all trades with the asset recorded on the Stellar ledger.</Info>
            </dd>
        </>}
        {asset.price > 0 && <>
            <dt>Current price:</dt>
            <dd>
                <AssetPriceChange priceDynamic={asset.price_dynamic} digits={7}/>
                <Info>Current indicative DEX price.</Info>
            </dd>
        </>}
        {asset.marketCap > 0 && <>
            <dt>Market cap:</dt>
            <dd>
                <UsdValue value={asset.marketCap} digits={0}/>
                <Info>Market capitalization - circulating supply (total supply minus the amount held in reserve by
                    the issuing organization) multiplied by the current price.</Info>
            </dd>
        </>}
        {asset.fullyDilutedValuation > 0 && asset.fullyDilutedValuation !== asset.marketCap && <>
            <dt>Fully diluted valuation:</dt>
            <dd>
                <UsdValue value={asset.fullyDilutedValuation} digits={0}/>
                <Info>Total supply multiplied by the current price.</Info>
            </dd>
        </>}
        {asset.allTimeHigh > 0 && <>
            <dt>All-time high:</dt>
            <dd>
                <UsdValue value={asset.allTimeHigh} digits={7}/>
                <Info>The highest daily volume-weighted average DEX price (counting only days with at least $10 of
                    trading volume), or the current price if it is higher.</Info>
            </dd>
        </>}
        {asset.allTimeLow > 0 && <>
            <dt>All-time low:</dt>
            <dd>
                <UsdValue value={asset.allTimeLow} digits={7}/>
                <Info>The lowest daily volume-weighted average DEX price (counting only days with at least $10 of
                    trading volume), or the current price if it is lower.</Info>
            </dd>
        </>}
        {!!issuerInfo && <AuthorizationFlags accountInfo={issuerInfo}/>}
        {!!issuerInfo && <LockStatus accountInfo={issuerInfo} forAsset/>}
    </dl>
})