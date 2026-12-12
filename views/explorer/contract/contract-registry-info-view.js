import React from 'react'
import {InfoTooltip as Info, AccountAddress, UtcTimestamp, formatExplorerLink} from '@stellar-expert/ui-framework'
import appSettings from '../../../app-settings'

const providers = {
    StellarRegistry: {
        name: 'Stellar Registry',
        links: {
            public: 'https://stellar.rgstry.xyz/',
            testnet: 'https://testnet.rgstry.xyz/'
        },
        formatContractLink: (link, name) => link + 'contracts/' + name.split('/').map(encodeURIComponent).join('/')
    }
}

export default function ContractRegistryInfoView({registry}) {
    if (!registry)
        return null
    const {provider, name, created, updated, registration, owner, deployer} = registry
    const registrationTx = parseRegistrationTx(registration)
    const displayName = formatRegistryName(name)
    const contractLink = getRegistryContractLink(provider, displayName)
    return <>
        <dt>Registry:</dt>
        <dd>
            {contractLink ?
                <a href={contractLink} target="_blank" rel="noopener noreferrer">{displayName}</a> :
                displayName}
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

/**
 * Registry name as displayed: `root` is the system namespace, so its names are shown without the channel prefix
 * @param {String} name - Registry name ({channel}/{name})
 * @return {String}
 */
export function formatRegistryName(name) {
    return (name || '').replace(/^root\//, '')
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
 * Link to the contract page in the registry explorer
 * @param {String} provider - Registry provider
 * @param {String} displayName - Registry name without the `root/` prefix
 * @return {String|null}
 */
function getRegistryContractLink(provider, displayName) {
    const info = providers[provider]
    const link = info?.links[appSettings.activeNetwork]
    if (!link || !displayName)
        return null
    return info.formatContractLink(link, displayName)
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
