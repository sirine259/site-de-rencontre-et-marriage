package com.marriage.controller;

import com.marriage.entity.User;
import com.marriage.repository.UserRepository;
import com.marriage.service.CallStateService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Controller
@Slf4j
public class CallSignalingController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CallStateService callStateService;

    private void sendToUser(Long userId, String destination, Object payload) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            messagingTemplate.convertAndSendToUser(
                    userOpt.get().getUsername(),
                    destination,
                    payload
            );
        } else {
            log.warn("Target user {} not found for call signaling", userId);
        }
    }

    @MessageMapping("/call.offer")
    public void handleCallOffer(@Payload Map<String, Object> payload) {
        Long callerId = Long.valueOf(payload.get("fromUserId").toString());
        Long targetUserId = Long.valueOf(payload.get("targetUserId").toString());
        boolean isVideo = payload.containsKey("isVideo") && Boolean.parseBoolean(payload.get("isVideo").toString());

        log.info("Call offer from user {} to user {}", callerId, targetUserId);

        CallStateService.CallResult result = callStateService.placeCall(callerId, targetUserId, isVideo);

        if (!result.success) {
            Map<String, Object> busyMsg = new HashMap<>(payload);
            busyMsg.put("type", "busy");
            busyMsg.put("message", result.message);
            sendToUser(callerId, "/queue/call", busyMsg);
            log.info("Call blocked: {} -> {} reason: {}", callerId, targetUserId, result.message);
            return;
        }

        sendToUser(targetUserId, "/queue/call", payload);
    }

    @MessageMapping("/call.answer")
    public void handleCallAnswer(@Payload Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("fromUserId").toString());
        Long targetUserId = Long.valueOf(payload.get("targetUserId").toString());

        callStateService.acceptCall(userId);

        Map<String, Object> answerMsg = new HashMap<>(payload);
        answerMsg.put("type", "answer");
        log.info("Call answer from user {} to user {}", userId, targetUserId);
        sendToUser(targetUserId, "/queue/call", answerMsg);

        Map<String, Object> acceptedMsg = new HashMap<>(payload);
        acceptedMsg.put("type", "accepted");
        sendToUser(userId, "/queue/call", acceptedMsg);
    }

    @MessageMapping("/call.ice-candidate")
    public void handleIceCandidate(@Payload Map<String, Object> payload) {
        Long targetUserId = Long.valueOf(payload.get("targetUserId").toString());
        sendToUser(targetUserId, "/queue/call", payload);
    }

    @MessageMapping("/call.end")
    public void handleCallEnd(@Payload Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("fromUserId").toString());
        Long targetUserId = Long.valueOf(payload.get("targetUserId").toString());

        callStateService.endCall(userId);

        log.info("Call end from user {} to user {}", userId, targetUserId);
        sendToUser(targetUserId, "/queue/call", payload);
    }

    @MessageMapping("/call.reject")
    public void handleCallReject(@Payload Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("fromUserId").toString());
        Long targetUserId = Long.valueOf(payload.get("targetUserId").toString());

        callStateService.endCall(userId);

        log.info("Call rejected by user {} from user {}", userId, targetUserId);
        sendToUser(targetUserId, "/queue/call", payload);
    }
}
