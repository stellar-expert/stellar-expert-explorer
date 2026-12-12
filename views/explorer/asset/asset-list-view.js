import React, {useCallback} from 'react'
import {
    AssetLink,
    Amount,
    Dropdown,
    Button,
    UtcTimestamp,
    useDependantState,
    useExplorerPaginatedApi,
    AssetDescriptor
} from '@stellar-expert/ui-framework'
import {navigation} from '@stellar-expert/ui-framework'
import GridDataActionsView from '../../components/grid-data-actions'
import {resolvePath} from '../../../business-logic/path'
import AssetSparkLine from './charts/asset-sparkline-chart-view'
import AssetPriceChange from './asset-price-change'

const orderOptions = [
    {value: 'rating', title: 'overall rating'},
    {value: 'volume7d', title: 'weekly trade volume'},
    {value: 'volume', title: 'overall trade volume'},
    {value: 'trustlines', title: 'asset holders'},
    {value: 'payments', title: 'total payments'},
    {value: 'created', title: 'asset age'}
]

export default function AssetListView({title, rows = 30, compact = false}) {
    const [{sort, order}, setState] = useDependantState(() => {
        const {sort = 'rating', order = 'desc'} = navigation.query
        return {
            sort,
            order
        }
    }, [compact])
    const assets = useExplorerPaginatedApi(
        {
            path: 'asset/',
            query: {
                sort,
                search: navigation.query.search
            }
        }, {
            autoReverseRecordsOrder: true,
            defaultSortOrder: order,
            limit: rows || 20,
            defaultQueryParams: {sort: 'rating', order: 'desc'}
            //dynamic price spread
            //dataProcessingCallback: records => records.map(stat => AssetViewModel.fromStats(stat))
        })

    const setSort = useCallback(function (sort) {
        const order = sort === 'created' ? 'asc' : 'desc'
        navigation.updateQuery({cursor: undefined, skip: undefined, sort, order})
        setState({sort, order})
    }, [])

    if (!assets.loaded)
        return <div className="loader"/>
    if (!assets.data?.length)
        return <div className="segment warning space">
            <div className="text-center"><i className="icon-warning-circle"/> Failed to load asset data</div>
        </div>
    return <div className="asset-list-view">
        <div className="dual-layout">
            <div>
                {!!title && <h3 style={{margin: '-0.2em 0 0'}}>{title}</h3>}
            </div>
            <div className="text-right text-small">
                Sort by <Dropdown options={orderOptions} onChange={setSort} value={sort}/>
            </div>
        </div>
        {!!title && <hr className="flare"/>}
        <table className="table exportable" data-export-prefix="assets">
            <thead>
            <tr>
                <th>Asset</th>
                {!compact && <>
                    <th className="collapsing text-center" key="created">Created</th>
                    <th className="collapsing nowrap text-right" key="supply">Supply</th>
                    <th className="collapsing text-right" key="holders">Holders</th>
                    <th className="collapsing text-right" key="transfers">Payments</th>
                </>}
                <th className="collapsing text-right">Price (24h)</th>
                <th className="collapsing export-ignore nowrap">Price (7d)</th>
            </tr>
            </thead>
            <tbody className="condensed">
            {assets.data.map(({asset, supply, created, trustlines, payments, price7d = []}) => {
                const descriptor = AssetDescriptor.parse(asset)
                const priceDynamic = price7d.map(([ts, price]) => [ts * 1000, price])
                return <tr key={descriptor.toString()}>
                    <td data-header="Asset: ">
                        <AssetLink asset={descriptor}/>
                    </td>
                    {!compact && <>
                        <td className="nowrap text-center" key="created" data-header="Created: ">
                            {descriptor.isNative ? '-' : <UtcTimestamp date={created} dateOnly/>}
                        </td>
                        <td className="nowrap text-right" key="supply" data-header="Supply: ">
                            <Amount amount={supply} adjust round/>
                        </td>
                        <td className="holders text-right" key="holders" data-header="Holders: ">
                            <Amount amount={trustlines.total} title="Total trustlines"/>/<Amount amount={trustlines.funded}/>
                        </td>
                        <td className="transfers text-right" key="transfers" data-header="Payments: ">
                            <Amount amount={payments}/>
                        </td>
                    </>}
                    <td className="nowrap text-right" data-header="Price (24h): ">
                        <AssetPriceChange priceDynamic={priceDynamic} compact={compact}/>
                    </td>
                    <td className="sparkline-container text-right export-ignore" data-header="Price (7d): ">
                        <AssetSparkLine sparklineData={priceDynamic} asset={descriptor} currency="USD"/>
                    </td>
                </tr>
            })}
            </tbody>
        </table>
        {!compact ?
            <GridDataActionsView model={assets}/> :
            <div className="space text-center">
                <Button small className="text-small" href={resolvePath('asset')}>Explore all Stellar assets</Button>
            </div>}
    </div>
}