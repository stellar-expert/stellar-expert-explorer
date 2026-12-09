import React from 'react'
import {InfoTooltip as Info, AccountAddress, UtcTimestamp, formatExplorerLink} from '@stellar-expert/ui-framework'
import appSettings from '../../../app-settings'

const providers = {
    StellarRegistry: {
        name: 'Stellar Registry',
        links: {
            public: 'https://stellar.rgstry.xyz/',
            testnet: 'https://testnet.rgstry.xyz/'
        }
    }
}

export default function ContractRegistryInfoView({registry}) {
    if (!registry)
        return null
    const {provider, name, created, updated, registration, owner, deployer} = registry
    const registrationTx = parseRegistrationTx(registration)
    return <>
        <dt>Registry:</dt>
        <dd>
            {name}
            <Info>
                <div style={{textAlign: 'left'}}>
                    {registrationTx ?
                        <a href={formatExplorerLink('tx', registrationTx)}>Registered</a> :
                        'Registered'} in <RegistryProviderLink provider={provider}/>
                    {!!created && <> <UtcTimestamp date={created}/></>}
                    <br/>
                    {!!updated && updated !== created && <>Updated <UtcTimestamp date={updated}/><br/></>}
                    {!!owner && <>Owner: <AccountAddress account={owner}/><br/></>}
                    {!!deployer && <>Deployer: <AccountAddress account={deployer}/><br/></>}
                    {!!name?.startsWith('unverified/') && <span className="dimmed">
                        Registered in the open <code>unverified</code> channel, where anyone can register a name.
                    </span>}
                </div>
            </Info>
        </dd>
    </>
}

function RegistryProviderLink({provider}) {
    const info = providers[provider]
    if (!info)
        return provider
    const link = info.links[appSettings.activeNetwork]
    if (!link)
        return info.name
    return <a href={link} target="_blank" rel="noopener noreferrer">{info.name}</a>
}

/**
 * Extract the transaction hash from a registry event id ({ledger}-{txHash}-op-{n}-event-{n})
 * @param {String} registration - Registry event id of the registration
 * @return {String|null}
 */
function parseRegistrationTx(registration) {
    const match = /^\d+-([0-9a-f]{64})-/.exec(registration || '')
    return match ? match[1] : null
}
