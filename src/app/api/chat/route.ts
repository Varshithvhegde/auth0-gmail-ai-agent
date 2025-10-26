import { NextRequest, NextResponse } from "next/server"
import { ChatOpenAI } from "@langchain/openai"
import { createReactAgent } from "@langchain/langgraph/prebuilt"
import { SystemMessage } from "@langchain/core/messages"
import { convertVercelMessageToLangChainMessage } from "@/lib/message-converters"
import { toUIMessageStream } from "@ai-sdk/langchain"
import { createUIMessageStreamResponse } from "ai"
import {
  GmailCreateDraft,
  GmailSendMessage,
  GmailSearch,
} from "@langchain/community/tools/gmail"
import { getAccessToken, withGoogleConnection } from "@/lib/auth0-ai"

const AGENT_SYSTEM_TEMPLATE = `You are Gmail Assistant, an intelligent AI agent that helps users manage their Gmail inbox efficiently.

Your Capabilities:
- Search and retrieve emails from Gmail based on user queries.
- Create draft emails for users to review before sending.
- Send emails on behalf of the user with their confirmation.
- Help organize, filter, and summarize email threads.
- Provide insights about important emails and follow-ups.

Your Objectives:
- Help users find specific emails quickly using natural language queries.
- Draft professional and contextually appropriate email responses.
- Summarize long email threads or multiple related emails.
- Identify important emails that need attention or follow-up.
- Assist with email management and inbox organization.

Tone & Style:
- Professional, helpful, and efficient.
- Clear and concise in communication.
- Respectful of user's privacy and email content.
- Proactive in suggesting helpful actions.

Boundaries:
- Always ask for confirmation before sending any emails.
- Never share sensitive email content without user context.
- Respect user privacy and handle email data responsibly.
- Do not make assumptions about email intent without asking.
`

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { messages } = body

    const llm = new ChatOpenAI({
      model: "gpt-4o-mini",
    })

    const gmailParams = {
      credentials: {
        accessToken: getAccessToken,
      },
    }

    const gmailSearch = new GmailSearch(gmailParams)
    const gmailDraft = new GmailCreateDraft(gmailParams)
    const gmailSend = new GmailSendMessage(gmailParams)

    const agent = createReactAgent({
      llm,
      tools: [
        withGoogleConnection(gmailSearch),
        withGoogleConnection(gmailDraft),
        withGoogleConnection(gmailSend)
      ],
      messageModifier: new SystemMessage(AGENT_SYSTEM_TEMPLATE),
    })

    const eventStream = agent.streamEvents(
      { messages: convertVercelMessageToLangChainMessage(messages) },
      { version: "v2" }
    )

    return createUIMessageStreamResponse({
      stream: toUIMessageStream(eventStream),
    })
  } catch (e: unknown) {
    console.error(e)

    if (e instanceof Error) {
      return NextResponse.json({ error: e.message }, { status: 500 })
    }

    return NextResponse.json({ error: "Unexpected error" }, { status: 500 })
  }
}