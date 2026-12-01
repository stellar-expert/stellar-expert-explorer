import React from 'react'
import {Button} from '@stellar-expert/ui-framework'
import {useDialogToggle} from '../utils/dialog-hooks'
import ActionDialogView from '../utils/action-dialog-view'

/**
 * Explains how to ask for a custom plan - by email to sales, there is no request form
 * @param {String} [dialogClassName] - lets a host page skin the dialog
 * @return {JSX.Element}
 */
export default function CustomPlanContactView({dialogClassName}) {
    const [isOpen, toggleDialog] = useDialogToggle()

    return <>
        <Button block outline onClick={toggleDialog}>Contact us</Button>
        {isOpen && <ActionDialogView title="Custom plan" cancelTitle="Close" onCancel={toggleDialog}
                                     className={dialogClassName}>
            Please send us an email to <a href="mailto:sales@stellar.expert">sales@stellar.expert</a> with the
            details regarding your needs. Tell us why the limits of
            the <a href="https://stellar.expert/pricing#plans">standard plans</a> are not working for you and
            what needs to be adjusted in your custom API plan. We will be happy to work with you to provide a
            service that meets all your requirements.
        </ActionDialogView>}
    </>
}
