
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api";

export default function Messages() {
  const location = useLocation();
  const token = localStorage.getItem("token");

  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  async function loadConversations() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/messages", config);
      const list = response.data;
      setConversations(list);

      const listingId = new URLSearchParams(location.search).get("listingId");

      if (listingId) {
        const startResponse = await api.post(
          `/messages/start/${listingId}`,
          {},
          config
        );

        const conversation = startResponse.data.conversation;

        setConversations((previous) => {
          const exists = previous.some(
            (item) => item._id === conversation._id
          );

          return exists ? previous : [conversation, ...previous];
        });

        await openConversation(conversation);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load conversations.");
    } finally {
      setLoading(false);
    }
  }

  async function openConversation(conversation) {
    try {
      setSelected(conversation);

      const response = await api.get(
        `/messages/${conversation._id}`,
        config
      );

      setMessages(response.data.messages);

      await api.patch(
        `/messages/${conversation._id}/read`,
        {},
        config
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load messages.");
    }
  }

  async function sendMessage(e) {
    e.preventDefault();

    if (!newMessage.trim() || !selected || sending) return;

    try {
      setSending(true);

      const response = await api.post(
        `/messages/${selected._id}/send`,
        { text: newMessage },
        config
      );

      setMessages((previous) => [...previous, response.data.data]);
      setNewMessage("");

      await loadConversations();
    } catch (err) {
      setError(err.response?.data?.message || "Message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");
  console.log("CURRENT USER:", currentUser);
  
  function getOtherPerson(conversation) {
    if (!currentUser) return "User";

    return currentUser.role === "host"
      ? conversation.guest?.name || "Customer"
      : conversation.host?.name || "Host";
  }

  if (loading) {
    return <div className="messages-page">Loading messages...</div>;
  }

  return (
    <div className="messages-page">
      <div className="messages-header">
        <h1>Messages</h1>
        <p>Connect with customers and property hosts.</p>
      </div>

      {error && <p className="message-error">{error}</p>}

      <div className="messages-layout">
        <aside className="conversation-list">
          <h2>Conversations</h2>

          {conversations.length === 0 ? (
            <p>No conversations yet.</p>
          ) : (
            conversations.map((conversation) => (
              <button
                key={conversation._id}
                className={`conversation-item ${
                  selected?._id === conversation._id ? "active" : ""
                }`}
                onClick={() => openConversation(conversation)}
              >
                <strong>{getOtherPerson(conversation)}</strong>
                <span>{conversation.listing?.title || "Property"}</span>
                <small>
                  {conversation.lastMessage || "Start a conversation"}
                </small>
              </button>
            ))
          )}
        </aside>

        <section className="chat-section">
          {!selected ? (
            <div className="empty-chat">
              <h2>Select a conversation</h2>
              <p>Your messages will appear here.</p>
            </div>
          ) : (
            <>
              <div className="chat-header">
                <h2>{getOtherPerson(selected)}</h2>
                <p>{selected.listing?.title || "Property"}</p>
              </div>

              <div className="chat-messages">
                {messages.length === 0 ? (
                  <p>No messages yet. Say hello!</p>
                ) : (
                  messages.map((message) => {
                    const senderId =
  typeof message.sender === "object"
    ? message.sender?._id
    : message.sender;

const currentUserId = currentUser?.id;

const isMine =
  String(senderId) === String(currentUserId);
  console.log("SENDER ID:", senderId);
console.log("CURRENT USER ID:", currentUserId);
console.log("IS MINE:", isMine);

                    return (
                      <div
                        key={message._id}
                        className={`chat-message ${
                          isMine ? "sent" : "received"
                        }`}
                      >
                        <p>{message.text}</p>
                        <small>
                          {new Date(message.createdAt).toLocaleString()}
                        </small>
                      </div>
                    );
                  })
                )}
              </div>

              <form className="chat-form" onSubmit={sendMessage}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Write your message..."
                  maxLength={5000}
                />

                <button type="submit" disabled={sending || !newMessage.trim()}>
                  {sending ? "Sending..." : "Send"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
