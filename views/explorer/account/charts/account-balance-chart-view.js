import React, {useEffect, useState} from 'react'
import {Dropdown, AssetSelector, formatExplorerLink, AssetDescriptor} from '@stellar-expert/ui-framework'
import {formatWithAutoPrecision} from '@stellar-expert/formatter'
import {navigation} from '@stellar-expert/ui-framework'
import {useAccountBalanceHistory} from '../../../../business-logic/api/account-api'
import {day, trimDate} from '../../../../util/date-utils'
import Chart, {ChartEngine} from '../../../components/chart/chart'
import EmbedWidgetTrigger from '../../widget/embed-widget-trigger'

const timeframe = 24 * 60 * 60 * 1000

function getChartData(balanceHistory, selectedAsset) {
    const today = trimDate(new Date(), day) * 1000
    let data = []
    let maxBalance = 0
    let balanceReset = 0
    for (let i = balanceHistory.length - 1; i >= 0; i--) {
        const entry = balanceHistory[i]
        const ts = entry[0] * 1000
        addBalanceReset(data, ts, balanceReset)
        const maxDayBalance = entry[1] / 10000000
        if (maxDayBalance > maxBalance) {
            maxBalance = maxDayBalance
        }
        data.push([ts, maxDayBalance])
        balanceReset = entry[1] !== entry[2] ?
            entry[2] / 10000000 : //max>final, need to reset next day
            0 //no reset needed
    }
    addBalanceReset(data, today, balanceReset)
    const startTs = data[1][0] - timeframe
    //init with 0
    data[0] = [startTs, 0]
    //extend with current balance if needed
    if (!data.some(v => !!v[1])) {
        data = []
    } else {
        const lastHistoryEntry = balanceHistory[0]
        if (lastHistoryEntry[1] !== lastHistoryEntry[2]) { //need to reset max on the next day

        }
        //extrapolate to the current date
        const lastDataTs = data[data.length - 1][0]
        if (lastDataTs < today) {
            data.push([today, balanceHistory[0][2] / 10000000])
        }
    }

    //res.yAxis[0].max = 1.2 * max
    const currency = AssetDescriptor.parse(selectedAsset).toCurrency()
    return {
        type: 'line',
        name: currency,
        color: ChartEngine.getOptions().colors[0],
        data,
        max: 1.1 * maxBalance
    }
}

function addBalanceReset(data, ts, balanceReset) {
    if (!balanceReset || !data.length)
        return
    const lastRecordedTs = data[data.length - 1][0]
    if (ts > lastRecordedTs + day * 1000) { //need to add reset data point
        data.push([lastRecordedTs + day * 1000, balanceReset])
    }
}

function pointFormatter() {
    return `<b>${formatWithAutoPrecision(this.y)} ${this.series.name}</b><br/>`
}

export default Chart.withErrorBoundary(function AccountBalanceChartView({account, noTitle, externallySelectedAsset}) {
    const [selectedAsset, setSelectedAsset] = useState(navigation.query.asset || externallySelectedAsset || 'XLM')
    const [scale, setScale] = useState(navigation.query.scale || 'linear')
    const {data: balanceHistory, loaded} = useAccountBalanceHistory(account.address, selectedAsset)

    useEffect(() => {
        if (externallySelectedAsset) {
            setSelectedAsset(externallySelectedAsset)
        }
    }, [externallySelectedAsset])

    if (!loaded)
        return <Chart.Loader container=""/>
    if (!balanceHistory?.length)
        return <Chart.Loader unavailable container=""/>
    const options = {
        tooltip: {
            pointFormatter
        },
        plotOptions: {
            series: {
                step: 'left'
            }
        },
        yAxis: [{
            type: scale,
            title: {
                text: 'Balance'
            },
            floor: 0
        }],
        series: [getChartData(balanceHistory, selectedAsset)]
    }


    const query = `?asset=${selectedAsset}&scale=${scale}`
    return <Chart type="StockChart" options={options} range noLegend container="" title={
                                                                                      !noTitle && <>
                                                                                          Balance History
                                                                                          <EmbedWidgetTrigger
                                                                                              path={`account/balance-chart/${account.address}${query}`}
                                                                                              title="Account Balance History"/>
                                                                                      </>
                                                                                  }>
        {!noTitle && <div className="flex-row">
            <div>
                Asset: <AssetSelector value={selectedAsset} predefinedAssets={account.assets} restricted
                                      onChange={setSelectedAsset}/>
                &emsp;
                <a href={formatExplorerLink('asset', selectedAsset)} target="_blank"
                   className="icon-open-new-window text-tiny" title="Asset details"/>
            </div>
            <div>
                Scale: <Dropdown value={scale} options={['linear', 'logarithmic']} onChange={setScale}/>&emsp;
            </div>
        </div>}
        {!!noTitle && <div>Asset: {AssetDescriptor.parse(selectedAsset).toCurrency()}</div>}
    </Chart>
})