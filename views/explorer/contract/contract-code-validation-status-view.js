import React from 'react'
import {InfoTooltip as Info, formatExplorerLink, UtcTimestamp} from '@stellar-expert/ui-framework'

export default function ContractCodeValidationStatusView({validation}) {
    if (!validation) //the source code has not been verified
        return null
    const isBlocksmith = validation.provider === 'Blocksmith'
    return <>
        <dt>Source code:</dt>
        <dd>
            {validation.repository ?
                <VerifiedStatus validation={validation} readMore={!isBlocksmith}/> :
                <span className="dimmed text-small">verified by <BlocksmithLink/></span>}
            {isBlocksmith && !!validation.repository && <span className="dimmed text-small">
                &emsp;validated by <BlocksmithLink/>
            </span>}
        </dd>
    </>
}

function VerifiedStatus({validation, readMore}) {
    const {commit, repository, ts} = validation
    const repoLink = `${repository}/tree/${commit}`
    const sourceRepo = parseSourceRepo(repository)
    return <>
        <a href={repoLink} target="_blank" rel="noreferrer"><i className="icon-github"/>{sourceRepo}</a>
        <Info link={readMore ? formatExplorerLink('contract', 'validation') : undefined}>
            <div style={{textAlign: 'left'}}>
                Source code confirmed <UtcTimestamp date={ts}/><br/>
                <i className="icon-github"/>{sourceRepo}<br/>
                at git commit <span title={commit}>{commit.substring(0, 7)}</span>
            </div>
        </Info>
    </>
}

function BlocksmithLink() {
    return <a href="https://blocksmith.co/" target="_blank" rel="noopener noreferrer">Blocksmith</a>
}

function parseSourceRepo(source) {
    const [_, owner, repo] = /github.com\/([^\/]+)\/([^\/]+)/.exec(source.toLowerCase())
    if (!owner || !repo)
        return 'repository'
    return owner + '/' + repo
}
