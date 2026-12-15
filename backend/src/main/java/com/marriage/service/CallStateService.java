package com.marriage.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
@ConditionalOnProperty(value = "app.call-state.provider", havingValue = "redis", matchIfMissing = true)
@Slf4j
public class CallStateService {

    private static final String CALL_PREFIX = "call:session:";
    private static final String USER_PREFIX = "call:user:";
    private static final long CALL_TTL_SECONDS = 300;

    @Autowired(required = false)
    private StringRedisTemplate redis;

    private final ObjectMapper mapper = new ObjectMapper().registerModule(new JavaTimeModule());

    public boolean isUserBusy(Long userId) {
        if (redis == null) return false;
        return Boolean.TRUE.equals(redis.hasKey(USER_PREFIX + userId));
    }

    public CallResult placeCall(Long callerId, Long calleeId, boolean isVideo) {
        if (redis == null) {
            return CallResult.busy("Redis non disponible");
        }
        if (isUserBusy(callerId)) {
            return CallResult.busy("Vous êtes déjà en appel");
        }
        if (isUserBusy(calleeId)) {
            return CallResult.busy("L'utilisateur est déjà en appel");
        }
        CallSession session = new CallSession(callerId, calleeId, isVideo, CallStatus.RINGING);
        try {
            String json = mapper.writeValueAsString(session);
            String sessionKey = CALL_PREFIX + callerId + "-" + calleeId;
            redis.opsForValue().set(sessionKey, json, CALL_TTL_SECONDS, TimeUnit.SECONDS);
            redis.opsForValue().set(USER_PREFIX + callerId, sessionKey, CALL_TTL_SECONDS, TimeUnit.SECONDS);
            redis.opsForValue().set(USER_PREFIX + calleeId, sessionKey, CALL_TTL_SECONDS, TimeUnit.SECONDS);
            log.info("Call placed: {} -> {} (video: {})", callerId, calleeId, isVideo);
            return CallResult.ok(session);
        } catch (JsonProcessingException e) {
            log.error("Redis serialization error", e);
            return CallResult.busy("Erreur interne");
        }
    }

    public void acceptCall(Long userId) {
        if (redis == null) return;
        String sessionKey = redis.opsForValue().get(USER_PREFIX + userId);
        if (sessionKey == null) return;
        try {
            String json = redis.opsForValue().get(sessionKey);
            if (json == null) return;
            CallSession session = mapper.readValue(json, CallSession.class);
            session.status = CallStatus.CONNECTED;
            redis.opsForValue().set(sessionKey, mapper.writeValueAsString(session), CALL_TTL_SECONDS, TimeUnit.SECONDS);
            log.info("Call accepted by {}", userId);
        } catch (JsonProcessingException e) {
            log.error("Redis deserialization error", e);
        }
    }

    public void endCall(Long userId) {
        if (redis == null) return;
        String sessionKey = redis.opsForValue().get(USER_PREFIX + userId);
        if (sessionKey == null) return;
        try {
            String json = redis.opsForValue().getAndDelete(sessionKey);
            if (json == null) return;
            CallSession session = mapper.readValue(json, CallSession.class);
            redis.delete(USER_PREFIX + session.callerId);
            redis.delete(USER_PREFIX + session.calleeId);
            session.status = CallStatus.ENDED;
            log.info("Call ended by {} (between {} and {})", userId, session.callerId, session.calleeId);
        } catch (JsonProcessingException e) {
            log.error("Redis deserialization error", e);
        }
    }

    public Long getPeerId(Long userId) {
        if (redis == null) return null;
        String sessionKey = redis.opsForValue().get(USER_PREFIX + userId);
        if (sessionKey == null) return null;
        try {
            String json = redis.opsForValue().get(sessionKey);
            if (json == null) return null;
            CallSession session = mapper.readValue(json, CallSession.class);
            return session.callerId.equals(userId) ? session.calleeId : session.callerId;
        } catch (JsonProcessingException e) {
            return null;
        }
    }

    @PreDestroy
    public void cleanup() {
    }

    public enum CallStatus {
        RINGING, CONNECTED, ENDED
    }

    public static class CallSession {
        public Long callerId;
        public Long calleeId;
        public boolean isVideo;
        public CallStatus status;

        public CallSession() {}

        public CallSession(Long callerId, Long calleeId, boolean isVideo, CallStatus status) {
            this.callerId = callerId;
            this.calleeId = calleeId;
            this.isVideo = isVideo;
            this.status = status;
        }
    }

    public static class CallResult {
        public final boolean success;
        public final String message;
        public final CallSession session;

        private CallResult(boolean success, String message, CallSession session) {
            this.success = success;
            this.message = message;
            this.session = session;
        }

        public static CallResult ok(CallSession session) {
            return new CallResult(true, null, session);
        }

        public static CallResult busy(String message) {
            return new CallResult(false, message, null);
        }
    }
}
